# "E SE...?" — canal de Shorts animados de curiosidades (pt-BR)

Projeto separado do Ecos do Além, no mesmo repositório. Responder em português (Brasil).
O criador trabalha pelo celular e quer que tudo seja explicado antes de executar.

## ESTADO ATUAL / PRÓXIMO PASSO (atualize ao avançar)
- DECIDIDO pelo criador em 08/12/2026 (substitui o briefing onde conflitar):
  - **Sem gancho de abertura e sem pergunta/chamada no final** ("vão ser só vídeos legais de assistir").
    O vídeo começa direto na história e termina nela.
  - **Página com as 6 tirinhas; ao contar cada parte, o quadro dá zoom até virar a tela inteira**
    (1080×1920), volta rápido à página e mergulha no próximo.
  - **Visual 3D voxel** (referência: reel "9 Claude Animation styles", cidade voxel com luz e bloom):
    palco em Three.js (`palco3d/`), personagens em blocos, luz real, sombras, texturas pixeladas,
    renderizado em baixa resolução e ampliado sem suavizar.
  - Episódio #01 novo: **"E se o sol entrasse pela sua janela?"** (o da gravidade foi trocado).
    Quadros: 1 pôr do sol perfeito (o sol vai crescendo); 2 o sol entra, CRÉC! + TUM!, óculos escuros caem
    na cara dele; 3 o gato arrepia, vira bola laranja (MIAU?!) — "agora são dois sóis"; 4 café ferve
    (BLUB...), marshmallow no garfo, CABUM!, cara preta de fuligem; 5 lá fora vira noite, a lua brava bate
    no vidro (TUM! TUM!); 6 o gato-bola dá um tapa no sol (POW!), ele sai voando (VUUUSH!), tudo volta,
    rapaz com fuligem e gato ainda bola.
- Feito: palco 3D (`palco3d/palco.js` + `capturar.mjs`) com sala, rapaz e gato voxel, sol, lua, cacos,
  óculos, fuligem, garfo/marshmallow, gato-pompom, noite lá fora. Primeira prova visual enviada ao criador.
- 08/12: #01 do sol renderizado (27,3 s, -17 LUFS): `episodios/01-sol.json` + `molde/montar3d.py`
  (página → zoom até tela cheia → volta → … → página final acesa). Render completo leva ~2 min.
  Aguardando opinião do criador sobre o vídeo.
- Roteiro 3D: "cameras" nomeadas, "quadros" com "cortes" (cam → fim, câmera anda), "trilhas" com
  quadros-chave por caminho (ex.: "rapaz.cabecaY", "sol.pos"; ease: suave/linear/quique/back/corte),
  "eventos" (onomatopeias/sons, tempo de cena), "narracao", "trilha". Imagens 3D em cache (cache/r3d).
- O molde antigo em Python (`molde/`, sprites 2D) e `episodios/01-gravidade.json` ficam como referência.

## Como rodar
- Dependências: `pip install opencv-python-headless piper-tts`; ffmpeg; `npm install` (three) na raiz.
- Palco 3D: `node e-se/palco3d/capturar.mjs pedidos.json pasta_saida` (Chromium headless com SwiftShader, ~0,5 s/imagem).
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
