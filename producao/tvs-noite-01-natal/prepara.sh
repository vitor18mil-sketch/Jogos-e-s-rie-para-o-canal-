#!/bin/sh
# Copia as dependências para a pasta do episódio antes de renderizar.
AQUI=$(cd "$(dirname "$0")/.." && pwd); D="$AQUI/tvs-noite-01-natal"
mkdir -p "$D/fontes"; cp "$AQUI"/tvs-01-kuchisake/fontes/*.ttf "$D/fontes/"
cp "$AQUI"/comum/*.js "$AQUI"/kit/*.js "$D/"; cp "$AQUI"/tvs-01-kuchisake/palco.js "$D/"
