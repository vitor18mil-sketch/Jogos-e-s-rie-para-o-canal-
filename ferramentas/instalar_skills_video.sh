#!/usr/bin/env bash
# Baixa os motores das skills de vídeo, sempre no commit que foi auditado (22/12/2026).
# Uso: bash ferramentas/instalar_skills_video.sh [explainer|stickman|tudo]
# Nada é gravado no repositório: os motores ficam em ~/.cache/skills-video.
# Para atualizar um commit, releia antes o código novo.
set -euo pipefail

BASE="${SKILLS_VIDEO_DIR:-$HOME/.cache/skills-video}"
EXPLAINER_COMMIT=54a75ec737d3f184998b5efeff1e823d6253c048
STICKMAN_COMMIT=fe587eb7ffb79d36af65e1d264fb1878eefe3f0a

baixar() { # nome, commit, padrões do sparse-checkout...
  local nome=$1 commit=$2 dir="$BASE/$1"; shift 2
  if [ "$(git -C "$dir" rev-parse HEAD 2>/dev/null || true)" = "$commit" ]; then
    echo "$nome: já está no commit auditado"; return
  fi
  mkdir -p "$dir"
  [ -d "$dir/.git" ] || git init -q "$dir"
  git -C "$dir" remote get-url origin >/dev/null 2>&1 ||
    git -C "$dir" remote add origin "https://github.com/doorlessai/$nome"
  git -C "$dir" sparse-checkout set --no-cone "$@"
  GIT_LFS_SKIP_SMUDGE=1 git -C "$dir" fetch -q --depth 1 --filter=blob:none origin "$commit"
  GIT_LFS_SKIP_SMUDGE=1 git -C "$dir" checkout -q --detach "$commit"
}

explainer() {
  baixar explainer-video "$EXPLAINER_COMMIT" '/*' '!/docs/'
  npm --prefix "$BASE/explainer-video" ci --ignore-scripts --no-audit --no-fund
  python3 -c 'import scipy, numpy, PIL, piper_tts' 2>/dev/null ||
    python3 -m pip install -q scipy numpy pillow piper-tts 2>/dev/null ||
    python3 -m pip install -q --break-system-packages scipy numpy pillow piper-tts
}

stickman() {
  baixar stickman-video-director "$STICKMAN_COMMIT" '/LICENSE' '/skills/'
  npm --prefix "$BASE/stickman-video-director/skills/directing-stickman-videos" \
    ci --ignore-scripts --no-audit --no-fund
}

case "${1:-tudo}" in
  explainer) explainer ;;
  stickman) stickman ;;
  tudo) explainer; stickman ;;
  *) echo "Uso: $0 [explainer|stickman|tudo]" >&2; exit 2 ;;
esac
echo "Pronto em $BASE"
