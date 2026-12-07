#!/usr/bin/env bash
# Finaliza o curta vertical: amplia para 1080x1920 (pixel nítido), põe os
# letreiros e monta o som. Mapa de som: episodios/01-corpo-seco-som.md
#
# Uso: ./montar_curta.sh video_mudo.mp4 saida.mp4
set -euo pipefail
ENT="${1:?uso: montar_curta.sh entrada.mp4 saida.mp4}"
SAI="${2:?uso: montar_curta.sh entrada.mp4 saida.mp4}"
S="$(cd "$(dirname "$0")/../sons" && pwd)"
FONTE=/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf
DUR=76

# som -> [arquivo, início em s]; o filtro abaixo segue esta ordem (entradas 1..N)
GRILOS="$S/05_corpo_seco_freesound_CC0/268962_Cicada_Insects_8_26_13_8_06_PM_wav.mp3"
VENTO="$S/01_gravacoes_reais_PD-CC0/vento_uivando_CC0.mp3"
PASSOS="$S/05_corpo_seco_freesound_CC0/218304_01-21_Footsteps__sneakers_on_gravel_and_leaves_wav.mp3"
TENSAO="$S/03_freesound_CC0_preview/drone_tensao_terror_CC0_freesound.mp3"
PULSO="$S/03_freesound_CC0_preview/drone_pulsante_terror_CC0_freesound.mp3"
TERRA="$S/01_gravacoes_reais_PD-CC0/estalos_ossos_madeira_fogo_PD.mp3"
RACHA="$S/03_freesound_CC0_preview/rachadura_madeira_1_CC0_freesound.mp3"
SUB="$S/04_seus_sons_ja_prontos/sfx_universo_riser_2_sub_grave_2s.mp3"
BOOM="$S/04_seus_sons_ja_prontos/sfx_universo_impacto_1_boom_profundo.mp3"
OSSO="$S/03_freesound_CC0_preview/estalo_galho_3_CC0_freesound.mp3"
REVERSO="$S/04_seus_sons_ja_prontos/sfx_universo_whoosh_2_reverso_sombrio.mp3"
CORDAS="$S/04_seus_sons_ja_prontos/sfx_universo_stinger_2_cordas_agudas.mp3"
QUEDA="$S/04_seus_sons_ja_prontos/sfx_universo_foto_3_bater_na_mesa.mp3"
ARRASTO="$S/05_corpo_seco_freesound_CC0/578492_Dragging_a_body_across_a_concrete_floor.mp3"
SINO="$S/04_seus_sons_ja_prontos/sfx_universo_stinger_3_sino_grave.mp3"

# atraso em ms + volume
ev() { echo "adelay=$1|$1,volume=$2"; }

ffmpeg -v error -y -i "$ENT" \
  -stream_loop -1 -i "$GRILOS" -stream_loop -1 -i "$VENTO" -i "$PASSOS" \
  -i "$TENSAO" -stream_loop -1 -i "$PULSO" -i "$TERRA" -i "$RACHA" -i "$SUB" -i "$BOOM" \
  -i "$OSSO" -i "$OSSO" -i "$OSSO" -i "$REVERSO" -i "$CORDAS" -i "$QUEDA" -i "$ARRASTO" -i "$SINO" \
  -filter_complex "
  [0:v]scale=1080:1920:flags=neighbor,
    drawtext=fontfile=$FONTE:text='Ele foi enterrado três vezes.':fontsize=58:fontcolor=0xd9d3c5:
      x=(w-text_w)/2:y=h*0.46:alpha='if(lt(t,0.3),0,if(lt(t,0.9),(t-0.3)/0.6,if(lt(t,2.2),1,if(lt(t,2.8),(2.8-t)/0.6,0))))',
    drawtext=fontfile=$FONTE:text='ECOS DO ALÉM':fontsize=96:fontcolor=0xd9d3c5:
      x=(w-text_w)/2:y=h*0.42:alpha='if(lt(t,70.6),0,if(lt(t,71.8),(t-70.6)/1.2,1))',
    drawtext=fontfile=$FONTE:text='CORPO-SECO':fontsize=54:fontcolor=0x9c7a52:
      x=(w-text_w)/2:y=h*0.42+130:alpha='if(lt(t,71.6),0,if(lt(t,72.6),(t-71.6),1))',
    drawtext=fontfile=$FONTE:text='episódio completo no canal':fontsize=40:fontcolor=0x8f8a80:
      x=(w-text_w)/2:y=h*0.42+230:alpha='if(lt(t,73.0),0,if(lt(t,73.8),(t-73.0)/0.8,1))'[v];

  [1:a]atrim=0:$DUR,asetpts=N/SR/TB,volume=0.45,afade=t=in:st=0:d=1.5,afade=t=out:st=41.7:d=0.35[a1];
  [2:a]atrim=0:$DUR,asetpts=N/SR/TB,highpass=f=150,volume='0.22+0.18*between(t,44,56)':eval=frame,
       afade=t=in:st=0:d=3,afade=t=out:st=55.8:d=0.6,afade=t=in:st=58:d=3[a2];
  [3:a]atrim=2:11,asetpts=N/SR/TB,afade=t=in:st=0:d=0.5,afade=t=out:st=8:d=1,$(ev 10000 0.55)[a3];
  [4:a]atrim=0:40,asetpts=N/SR/TB,afade=t=in:st=0:d=8,afade=t=out:st=36:d=1.5,$(ev 24000 0.35)[a4];
  [5:a]atrim=0:22,asetpts=N/SR/TB,afade=t=in:st=0:d=4,afade=t=out:st=11.5:d=0.4,afade=t=in:st=14:d=2,afade=t=out:st=21.4:d=0.5,$(ev 44000 0.6)[a5];
  [6:a]atrim=5:17,asetpts=N/SR/TB,afade=t=in:st=0:d=2,afade=t=out:st=11.6:d=0.4,$(ev 44200 0.9)[a6];
  [7:a]atrim=0:7,asetpts=N/SR/TB,afade=t=in:st=0:d=1,afade=t=out:st=6.4:d=0.6,$(ev 50000 0.7)[a7];
  [8:a]$(ev 56100 0.8)[a8];
  [9:a]$(ev 58000 1.0)[a9];
  [10:a]$(ev 59400 1.0)[a10];
  [11:a]$(ev 60900 1.0)[a11];
  [12:a]$(ev 61900 1.0)[a12];
  [13:a]$(ev 62500 0.8)[a13];
  [14:a]$(ev 63600 0.9)[a14];
  [15:a]$(ev 65700 1.0)[a15];
  [16:a]atrim=2:8,asetpts=N/SR/TB,lowpass=f=2400,afade=t=in:st=0:d=0.3,afade=t=out:st=2:d=3.8,$(ev 67300 0.9)[a16];
  [17:a]$(ev 71000 0.8)[a17];

  [a1][a2][a3][a4][a5][a6][a7][a8][a9][a10][a11][a12][a13][a14][a15][a16][a17]
    amix=inputs=17:duration=first:normalize=0,atrim=0:$DUR,
    loudnorm=I=-17:TP=-1.5:LRA=14,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[a]
  " -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 22 -maxrate 16M -bufsize 32M -pix_fmt yuv420p \
    -c:a aac -b:a 192k -movflags +faststart -t $DUR "$SAI"
echo "$SAI"
