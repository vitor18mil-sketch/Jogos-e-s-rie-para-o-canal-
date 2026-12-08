#!/bin/sh
# Uso: sh render.sh <pasta> [stills|video]   — renderiza um teste com as ferramentas da Lemo-Opuscar
set -e
AQUI=$(cd "$(dirname "$0")" && pwd); D="$AQUI/$1"; LIB=${LEMO_OPUSCAR_HOME:-/home/user/lemomo-ai/lemo-opuscar}
cp "$AQUI/comum.js" "$D/"; mkdir -p "$D/fontes"; cp "$AQUI"/fontes/*.ttf "$D/fontes/"
cd "$LIB"
if [ "${2:-stills}" = stills ]; then
  node core/render/still.mjs "$D" 1 4 6.2 8.2 9.2 --size 1080x1920 --out "$D/stills"
else
  node core/render/video.mjs "$D" --fps 24 --workers 4 --size 1080x1920 --out "$D/out/video.mp4"
  ffmpeg -y -loglevel error -i "$D/out/video.mp4" -i "$AQUI/som.wav" -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest "$AQUI/$1.mp4"
  echo "pronto: $AQUI/$1.mp4"
fi
