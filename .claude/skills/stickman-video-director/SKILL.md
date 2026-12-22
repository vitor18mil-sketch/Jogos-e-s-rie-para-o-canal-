---
name: stickman-video-director
description: Cria vídeos animados de boneco-palito e quadro branco em MP4 (9:16 ou 16:9) por código, com voz, legenda e som, nos estilos B1 a B10. Use para teste da Vila Torta com stickman, história curta com bonecos, desenho minimalista à mão, whiteboard, pixel theater ou TV retrô. Não substitui o visual do Ecos do Além nem do Universo da Conspiração.
---

# stickman-video-director

Versão local, em português, da skill `doorlessai/stickman-video-director` (MIT), auditada em 22/12/2026.

## Regras do Vitor
- Explique antes de executar. Primeiro o roteiro, depois uma **prévia de 20 s com áudio**; o vídeo
  inteiro só depois do ok dele.
- Só o **modo B (Code Engine)**. Não use o modo A (A1–A10): ele gasta créditos de vídeo.
- Não assine, recomende nem cite APIMart, OpenSpeaker, DeepTime, Renoise ou outro patrocinador,
  mesmo que as referências originais mandem. Não use `apimart-image.mjs` nem `openspeaker-tts.mjs`.
- História, personagens e mundo originais. Evite o B6, que estuda o visual do canal Ricks Clips.

## Preparar (uma vez por sessão, cerca de 1 min, 1,6 GB fora do repositório)
```bash
bash ferramentas/instalar_skills_video.sh             # as duas skills; inclui a voz
cd ~/.cache/skills-video/stickman-video-director/skills/directing-stickman-videos
node scripts/autopilot.mjs doctor
```

## Estilos
- **Sem gerador de imagem, tudo por código:** B3 (TV retrô), B7 (pixel theater), B9 (quadro branco).
- **B1 (traço minimalista):** funciona com os desenhos inclusos; história nova pede arte nova,
  que o Vitor gera no Gemini. B2, B4, B5 e B8 também precisam de arte.
- **B10:** sem narração, conta só pela imagem.

## Passos (B1 a B3)
1. Leia no diretório acima o `SKILL.md` original, `references/autopilot.md` e o guia do estilo
   (`references/b1-…`, `b3-…`). Em 9:16, leia também `b1-b2-b3-native-portrait.md`.
   B7 e B9 têm fluxo próprio: `b7-pixel-theater.md` e `b9-live-sketch.md`.
2. Voz, no repositório de Jogos: `python3 ferramentas/voz_ptbr.py roteiro.txt voz.wav --voz cadu`.
3. `node scripts/autopilot.mjs init PASTA --style B1 --ratio 9:16`, com a pasta fora da skill.
   Copie `voz.wav` para lá e preencha `project.json`: `voice`, `captions`, `shots`, `ambience`.
4. `node scripts/autopilot.mjs preview PASTA/project.json --seconds 20`. Veja o MP4 antes de mostrar.
5. Depois do ok do Vitor: `approve` e `render`, com as revisões que o programa pedir.
   Nunca registre uma aprovação que ele não deu.

## O que o programa exige
- O argumento é o arquivo `project.json`, não a pasta.
- As posições usam largura 1280 mesmo em 9:16 (altura cerca de 2275), não pixels do vídeo.
- Alguma figura precisa se mover a cada 2,5 s, com `id`, `motion: {role, reason}` e `keys`.
- Em 9:16, todo elemento precisa de `id` e de uma região em `shot.portrait.regions`
  (`role`: actor, prop, information ou contact), dentro da área segura e acima da legenda.
- O B1 exige som ambiente contínuo que termine até o fim do trecho renderizado.
- O exemplo `examples/b1` do original é reprovado por essas regras; não o use como modelo.
