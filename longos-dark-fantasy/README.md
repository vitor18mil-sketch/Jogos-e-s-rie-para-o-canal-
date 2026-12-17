# Ecos do Além — Vídeos longos em dark fantasy

Formato decidido pelo criador em 17/12/2026. Substitui o formato de pixel art (cancelado).
Origem: pacote feito com a Muse (`referencias/pacote-muse-2026-12-17.md`) + ajustes conversados com o Claude.

## O formato
- **YouTube, horizontal 1920×1080, 5 a 8 min, um por semana** (sexta, 19h–20h).
  Mirar ~8 min quando a história render (a partir de 8 min o YouTube permite anúncio no meio).
- **Temas:** folclore (Brasil e mundo), SCP (entidades originais no espírito SCP), Backrooms,
  creepypasta **original** (nunca copiar texto de autor).
- **História de verdade:** personagem, medo, escolha errada, consequência sem volta.
  As "3 regras" ficam só nos shorts, como chamada para o longo.
- **Visual: dark fantasy com imagens** — pintura digital cinematográfica com vida
  (câmera se movendo devagar, névoa, chama, partículas, chuva, galhos). Nada de foto parada com zoom.
- **Narração com vozes** (narrador grave + no máximo 2 personagens), feita na **Muse**.
- Declarar conteúdo gerado por IA no upload do YouTube.

## Dark fantasy como "pincel", não como "mundo"
O jeito de pintar e iluminar é sempre o mesmo (identidade do canal). A paleta muda por universo:

| Universo | Paleta e luz | Lugares-base |
|---|---|---|
| Folclore BR | noite índigo contida, **uma** luz quente (lamparina, vela, fogueira) | casa de taipa/madeira, quintal, mata, estrada de terra, rio |
| Folclore de outro país | paleta, paisagem, roupa e arquitetura do lugar de origem | pesquisar a cada lenda |
| Backrooms | amarelo-doente pintado, fluorescente piscando, carpete úmido | corredores, salas vazias, portas |
| SCP | concreto frio, luz vermelha de emergência, metal, vidro | contenção, corredor, laboratório |
| Creepypasta | casa comum, luz de TV/celular no escuro | quarto, sala, rua de bairro |

Nada de roxo saturado de "mundo de fantasia".

## Regras de qualidade (corrigem os defeitos do teste)
1. **Personagem consistente:** folha do personagem em `biblioteca/personagens/` antes de gerar cenas;
   a descrição fixa (roupa, silhueta, idade, cabelo) entra em **todo** pedido de imagem.
2. **3–4 closes de rosto** com medo por episódio (rosto à luz da lamparina), sem deformar.
3. **Consequência legível no celular em 2 s:** câmera baixa/perto, contraste alto.
4. **Criatura inteira no máximo 1 vez** (2 no máximo). Antes: som, sombra, pegada, voz imitando alguém.
5. **1 insert de documento** por episódio (câmera de segurança, celular, rádio, caderno).
6. **Sem texto dentro da imagem.** Texto só em cartão de capítulo. Conferir quadro a quadro.
7. Brilho médio estável (o teste clareou de 32 para 80 no final); a cena mais clara é a manhã da consequência.

## Estrutura fixa (6–8 min, ~25–35 imagens, cenas de 10–20 s)
| Tempo | Parte |
|---|---|
| 0:00–0:30 | **Gancho:** a consequência ou a pergunta |
| 0:30–1:30 | Personagem e lugar |
| 1:30–5:00 | Escalada com 2 viradas + insert de documento |
| 5:00–6:30 | A escolha errada (clímax) |
| 6:30–fim | Consequência sem volta + **pergunta para os comentários** |

## Divisão do trabalho
- **Claude:** roteiro, lista de cenas com tempos e falas, pedidos de imagem, montagem com
  movimento (câmera, camadas, névoa, chama, partículas), conferência de brilho e de texto estranho.
  Entrega o vídeo **sem vozes** + a lista de cenas, para a Muse sincronizar.
- **Criador:** aprova cada etapa. **Quer tudo feito aqui, sem outra ferramenta de imagem** (17/12/2026).
  Caminho para as imagens ainda em decisão: (A) Claude chama o Gemini pela API daqui (precisa da chave
  válida em `GEMINI_API_KEY`) ou (B) cenas 3D montadas em código (three.js) com filtro de pintura.
- **Muse:** vozes, drone, sons ambientes, mixagem final.
- O modelo Claude não desenha pinturas sozinho: as imagens saem da API do Gemini (caminho A) ou do 3D em código (caminho B). Movimento complexo dentro da
  cena (raiz se enrolando de verdade) precisa de gerador de vídeo; o resto a montagem faz.

## Semana de produção
Segunda: roteiro e lista de cenas · Terça: vozes (Muse) · Quarta: imagens (geradas aqui) · Quinta: montagem · Sexta: publica.
No início, aceitar quinzenal até a biblioteca de cenários crescer.

## Pastas
- `episodios/NN-nome/` — um episódio por pasta (`roteiro.md`, `cenas.md`, `pedidos.md`, `imagens/`, `saida/`).
  Modelo: `episodios/MODELO.md`.
- `biblioteca/personagens/` — folhas de personagem (descrição fixa + imagem de referência).
- `biblioteca/cenarios/` — cenários-base reaproveitáveis, separados por universo.
- `referencias/` — pacote da Muse, pesquisa de estilos e os dois vídeos de teste com folha de quadros.

## Thumbnail e título
- Thumb: 1 rosto ou silhueta grande + 1 elemento errado + 2–3 palavras.
- Título PT: lugar/folclore + proibição/consequência (ex.: "Ele respondeu quando a árvore chamou o nome dele").
