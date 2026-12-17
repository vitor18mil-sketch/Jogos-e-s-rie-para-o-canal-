# Palco 3D — teste do Corpo-Seco

Cena feita **só com código** (three.js), sem gerador de imagem: personagem de cabeça grande
em 3D estilizado dentro de um cenário escuro e detalhado. Referência de estilo: 3D estilizado
de bonecos de cabeça grande (só referência, nada copiado).

## Arquivos
- `personagem.js` — André (descrição fixa: ~30 anos, pele morena, cabelo preto, camisa xadrez
  verde-musgo, jeans, botina, lamparina na mão direita). Pose: andar, medo (olhos arregalam,
  pupila encolhe, sobrancelha sobe, boca abre, tremor), passo para trás, piscar, chama tremendo.
- `cenario.js` — quintal à noite: casa de tábuas com tinta descascando e janela acesa, árvore
  seca com oco, raízes fixas e **raízes vivas** (rastejam até o personagem e se enrolam),
  bananeiras, cerca, mato balançando, poças, neblina em camadas, chuva fina, vaga-lumes, lua.
- `cena.js` — os 3 planos (15 s, 24 fps, 1920×1080) e a pós-produção (brilho nas luzes,
  vinheta, grão, sombras índigo, fade).
- `util.js` — aleatório com semente (gravação determinística) e texturas pintadas em canvas.

## Planos do teste
| Tempo | Plano |
|---|---|
| 0–6 s | Aberto, de lado: André sai da casa e anda até a árvore com a lamparina |
| 6–9,6 s | Close do rosto: o medo chega |
| 9,6–15 s | Câmera baixa entre as raízes: elas rastejam até os pés dele, ele recua, a lamparina falha, escurece |

## Como gravar
```
npm install
PAGINA=longos-dark-fantasy/palco/index.html node teste/gravar.js longos-dark-fantasy/palco/saida/teste.mp4
```
Ver ao vivo no navegador: servir a raiz do projeto e abrir `longos-dark-fantasy/palco/index.html`.
Os vídeos (`*.mp4`) não vão para o git.
