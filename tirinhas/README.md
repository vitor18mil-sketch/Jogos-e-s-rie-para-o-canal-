# Tirinhas de mitos e folclore (série extra do Ecos do Além)

Decidido pelo criador em 09/12/2026:
- Série **extra** do Ecos do Além (não a principal): mitos e folclores do mundo todo no formato de
  **tirinha de 6 quadros** do "E SE...?" (página → quadro cresce até tela cheia → volta → … → página final).
- **Fidelidade total à fonte original**: o objetivo é mostrar o mito para as pessoas conhecerem.
  Nada inventado por cima; detalhes tirados da fonte, citada.
- **Narração: o criador grava no CapCut.** O vídeo sai sem voz, com trilha, sons e texto; entregar junto
  a lista das falas com os tempos.
- Testando dois estilos: **voxel** e **2D pixel art** (sprites dentro do cenário 3D). Aguardando escolha.
- 09/12: vídeos-teste da mesma cena nos dois estilos (`saida/teste_yomi_voxel.mp4` e `teste_yomi_2d.mp4`, 12,6 s):
  Izanagi tira o pente do laço esquerdo do cabelo, quebra um dente e o acende; a luz revela Izanami e os oito
  deuses do trovão; close no rosto dele; plano por trás dela enquanto ele recua. Aguardando o criador escolher.

## Episódio em preparo: Izanagi e Izanami (Japão)
Fonte: *Kojiki* (712), trad. Basil Hall Chamberlain (1882, domínio público).
1. O casal criador (as ilhas do Japão). 2. Izanami morre ao dar à luz o deus do fogo e vai para Yomi.
3. Izanagi desce; ela diz que já comeu a comida de Yomi, vai pedir aos deuses de lá, e pede que ele não olhe.
4. Ele acende o dente do pente e vê Izanami em decomposição, com os oito deuses do trovão (sem gore; sombra).
5. "Você me envergonhou": as mulheres de Yomi (shikome) o perseguem; o enfeite do cabelo vira uvas,
   o pente vira brotos de bambu; os deuses do trovão e o exército de Yomi; os três pêssegos na ladeira.
6. A pedra na ladeira Yomotsu-hirasaka: "mil por dia" / "mil e quinhentos" → por isso, todo dia,
   mil pessoas morrem e mil e quinhentas nascem.

## Arquivos
- `palco/yomi.js` + `yomi.html`: cenas "chama" (salão de Yomi) e "pedra" (ladeira), estilos voxel e 2d.
  Render: `node e-se/palco3d/capturar.mjs pedidos.json saida /tirinhas/palco/yomi.html`
- `ferramentas/sprites_yomi.py` → `sprites/*.png` (pixel art por código, roupas do período Kofun; 40×72 px,
  poses de costas e de frente; Izanami com a cabeça baixa e erguida).
- `ferramentas/teste_cena.py voxel|2d [--quadros 1.2,3.6]` → vídeo-teste (planos, estado por tempo, som).
  Render ~1 min por estilo. Cache em `cache/`, vídeos em `saida/` (fora do git).
- `sons/`: sons reais CC0 do Freesound (prévias MP3), créditos em `sons/CREDITOS.csv`.
  Em 09/12 a API do Freesound voltou a responder (o proxy injeta a credencial).
