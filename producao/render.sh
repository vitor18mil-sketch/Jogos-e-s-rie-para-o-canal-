#!/bin/sh
# Uso: sh producao/render.sh <pasta> stills <t…>  |  sh producao/render.sh <pasta> video <ini> <dur> <saida.mp4>
set -e
AQUI=$(cd "$(dirname "$0")" && pwd); D="$AQUI/$1"; T="$AQUI/../testes-estilos"; LIB=${LEMO_OPUSCAR_HOME:-/home/user/lemomo-ai/lemo-opuscar}
cp "$T/comum.js" "$D/"; mkdir -p "$D/fontes"; cp "$T"/fontes/*.ttf "$D/fontes/"
cp "$AQUI"/comum/*.js "$D/"
[ "$D" != "$AQUI/kit" ] && cp "$AQUI"/kit/*.js "$D/"
cd "$LIB"; modo=$2; shift 2
if [ "$modo" = stills ]; then node core/render/still.mjs "$D" "$@" --size 1080x1920 --out "$D/stills"
else node core/render/video.mjs "$D" --fps 24 --workers 4 --size 1080x1920 --q "ini=$1&dur=$2" --out "$3"; fi
