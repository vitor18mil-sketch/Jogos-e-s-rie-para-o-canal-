#!/usr/bin/env bash
# Monta a trilha da cena de teste e junta ao vídeo.
#
# A ideia central (mapa de som do Ep. 1): os insetos somem antes da imagem
# mudar. É o aviso que o público aprende sem ninguém explicar.
#
# Uso: ./montar_som.sh entrada.mp4 saida.mp4
set -euo pipefail

ENTRADA="${1:?uso: montar_som.sh entrada.mp4 saida.mp4}"
SAIDA="${2:?uso: montar_som.sh entrada.mp4 saida.mp4}"
S="$(cd "$(dirname "$0")/../sons" && pwd)"

GRILOS="$S/05_corpo_seco_freesound_CC0/268962_Cicada_Insects_8_26_13_8_06_PM_wav.mp3"
VENTO="$S/01_gravacoes_reais_PD-CC0/vento_uivando_CC0.mp3"
DRONE="$S/03_freesound_CC0_preview/drone_pulsante_terror_CC0_freesound.mp3"
ESTALOS="$S/01_gravacoes_reais_PD-CC0/estalos_ossos_madeira_fogo_PD.mp3"

ffmpeg -v error -y \
  -i "$ENTRADA" \
  -stream_loop -1 -i "$GRILOS" \
  -stream_loop -1 -i "$VENTO" \
  -stream_loop -1 -i "$DRONE" \
  -i "$ESTALOS" \
  -filter_complex "
    [1:a]atrim=0:20,asetpts=N/SR/TB,
         volume=0.42,
         afade=t=in:st=0:d=2,
         afade=t=out:st=10.5:d=2.2[grilos];

    [2:a]atrim=0:20,asetpts=N/SR/TB,
         volume=0.30,
         highpass=f=160,
         afade=t=in:st=0:d=3[vento];

    [3:a]atrim=0:20,asetpts=N/SR/TB,
         volume=0.0,
         afade=t=in:st=12:d=5,
         volume=0.55[drone];

    [4:a]atrim=0:7,asetpts=N/SR/TB,
         adelay=13000|13000,
         volume=0.80,
         afade=t=in:st=13:d=1.5[estalos];

    [grilos][vento][drone][estalos]amix=inputs=4:duration=first:normalize=0,
      alimiter=limit=0.92,
      aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[a]
  " \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest "$SAIDA"

echo "$SAIDA"
