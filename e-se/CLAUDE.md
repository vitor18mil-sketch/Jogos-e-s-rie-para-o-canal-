# "E SE...?" — canal de Shorts animados de curiosidades (pt-BR)

Projeto separado do Ecos do Além, no mesmo repositório. Responder em português (Brasil).
O criador trabalha pelo celular e quer que tudo seja explicado antes de executar.

## ESTADO ATUAL / PRÓXIMO PASSO (atualize ao avançar)
- 08/12/2026: molde v2 em Python pronto (`molde/render.py` + `molde/sala.py`), roteiro do #01 em
  `episodios/01-gravidade.json`. Conferido só por quadros parados; o MP4 completo ainda não foi renderizado.
- O criador pediu mudanças (aguardando respostas dele):
  1. Mostrar a página com as 6 tirinhas e, ao contar cada parte, dar zoom até o quadro virar a tela
     inteira (1080×1920); voltar rápido à página entre um quadro e outro.
  2. Visual mais bonito e fluido, tipo "3D low-poly/HD-2D" (referência: reel "9 Claude Animation styles",
     cidade voxel com luzes, neve e bloom): sala em 3D no Three.js (Chromium headless), luz de pôr do sol
     com sombras, texturas pixeladas, poeira no feixe de luz, bloom. Personagens: VOXEL (decidido pelo criador
     em 08/12). O criador quer mudar o roteiro do #01 (aguardando a ideia dele).
  Plano: 1) imagem parada da sala 3D para aprovação; 2) animar e montar o vai-e-volta página/tela cheia;
  3) renderizar o #01. O roteiro JSON continua valendo.

## Como rodar
- Dependências: `pip install opencv-python-headless piper-tts`; ffmpeg.
- Voz (não vai pro git, 63 MB): baixar em `e-se/vozes/`
  `https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/faber/medium/pt_BR-faber-medium.onnx` (+ `.onnx.json`).
- Sons extras (tique, estrelas, pop, trilha): `python3 e-se/ferramentas/montar_sons.py`.
  Os 14 sons reais do criador ficam em `sons/pacote/` e têm prioridade.
- Conferir: `python3 e-se/molde/render.py e-se/episodios/01-gravidade.json --quadros 2.5,8.1`
- Vídeo: `python3 e-se/molde/render.py e-se/episodios/01-gravidade.json` → `e-se/saida/` (+ lista de quadros-chave).
- Rede: o Freesound (API) recusou a conexão em 08/12; edge-tts não alcança o servidor. Piper e Hugging Face funcionam.

## Briefing original (resumo fiel)
- Vertical 1080×1920, 24 fps, ~20 s. Retenção: gancho nos 2 primeiros segundos, cortes de 1–2 s, piada a cada ~2 s.
- Poucos tokens por vídeo: episódio novo = só um roteiro JSON + rodar o script; renderizar uma vez,
  conferir 3–4 quadros parados antes.
- Formato fixo "E SE...? #NN": tirinha de jornal com 6 quadros (grade 2×3, quadros de 500×432 px), ordem de gibi,
  numerinho 1–6. Quadro ativo: cor cheia, borda âmbar grossa, zoom ~10%, sombra; parados: ~50% de brilho,
  dessaturados, congelados (1º frame se ainda não passaram, último se já passaram). No final os 6 acendem.
  Topo: tag "E SE...? #NN" + título. Base: "QUAL 'E SE' VOCÊ QUER VER? COMENTA."
  Zona segura: nada de texto a menos de 150 px do topo ou 250 px da base.
- Estilo HD-2D: mesma sala de estar em todos os episódios (sofá, TV, mesa com xícara, gato no tapete,
  rapaz no sofá, janela com pôr do sol), luz âmbar de fim de tarde, bloom, vinheta.
  Nada de texto inventado nas paredes/TV. Nada de vídeo gerado por IA: animação por código.
- Onomatopeias: pt-BR, MAIÚSCULAS, fonte Anton, amarelo ou vermelho com contorno preto, fundo de explosão;
  texto por código; pop + tremida no impacto; cada uma marca um impacto real. Vocabulário: CABUM!, PLOFT!,
  VUSH!, ZÁS!, TUM!, CRÉC!, BOOM!, POW!, BLUB..., MIAU?!, VUUUSH!. Som entra ~0,02–0,05 s antes do pop.
- Áudio: trilha leve em loop com ducking, ZÁS nas trocas de quadro, tique/DING na contagem,
  narração TTS gratuita (Piper) + legendas grandes.
- Final em loop: o último frame leva de volta ao primeiro.
- Monetização: o YouTube aperta contra conteúdo repetitivo em série. Variar humor e roteiro entre episódios
  e conferir a política atual antes de publicar muitos vídeos.
