# Guia visual — Ecos do Além

Análise feita a partir de 30 s de gameplay de *Enigma of Fear* (Enigma do Medo),
canal @LongplaysHD, enviados pelo criador. Serve como **alvo de qualidade**,
nunca como material a copiar.

---

## 1. A descoberta mais importante: a tela é quase toda preta

Medição real dos frames (área do jogo, sem as bordas):

| Cena | Pixels acima de brilho 70 (de 255) |
|---|---|
| Cemitério à noite | **0,1 %** |
| Floresta com vaga-lumes | **0,9 %** |
| Interior com lanterna | **4,8 %** |

Mais de **90 % da tela fica em `#000c0c`**, um preto levemente esverdeado — não
é preto puro. O medo nasce daí: o olho procura informação e quase não encontra.

> **Regra do canal:** menos de 5 % da tela iluminada nas cenas de tensão.
> Quando quase tudo está escuro, cada ponto de luz vira um acontecimento.

## 2. Paleta

**Base (o escuro):**
- `#000c0c` — preto esverdeado, o fundo de tudo
- `#000c18` — azul muito escuro, usado no céu e no ar
- `#001818` / `#0c1818` — verde-azulado das folhagens no escuro

**Luzes (a minoria que aparece):**
- `#a0a064` / `#8c8c50` / `#646428` — amarelo-esverdeado de vaga-lume, vela, lampião
- `#00283c` — azul frio de luar
- `#f0f0f0` — branco estourado da lanterna (só em interiores)
- `#502828` / `#3c2828` — vermelho escuro, sangue e sinais sobrenaturais

**Como usar:** base fria e dessaturada + luz quente pontual. O contraste entre
o frio do ambiente e o quente da chama é o que dá o clima.

## 3. Iluminação

- Luz **pontual e local**: lampião na mão, vaga-lumes, janelas acesas ao longe.
- Nenhuma luz ambiente geral. O que está longe da fonte **some**, não fica escuro.
- A luz **não alcança longe**: o raio é curto, o que esconde o cenário e cria tensão.
- Vinheta forte: as bordas do quadro são mais escuras que o centro.
- Luzes de apoio ao fundo (janelas quentes, vulto azulado) servem de guia e dão profundidade.

## 4. Câmera

- **Visão 3/4 de cima**, levemente inclinada. Vê-se o chão e o rosto do personagem.
- O personagem fica **pequeno na tela**: ocupa cerca de 1/8 da altura do quadro.
  Isso faz o ambiente dominar e a pessoa parecer vulnerável.
- Enquadramento largo, quase cinematográfico.

## 5. O personagem

- Sprite em pixel art, mas **não é pixelão retrô**: os pixels são pequenos e há
  sombreado suave. Lê-se como ilustração, não como jogo de 8 bits.
- Proporção levemente estilizada: cabeça grande em relação ao corpo (±1:4).
- **Silhueta escura com poucos acentos claros**: o rosto, um detalhe dourado na
  roupa, o cabelo em vermelho escuro. O resto some no preto.
- Sempre virado para a câmera, em visão 3/4.

## 6. Cenário

- Camadas com profundidade: folhagem na frente, personagem no meio, construções ao fundo.
- Muita vegetação quebrando a silhueta, o que esconde o que vem a seguir.
- Texturas sujas e irregulares: nada de superfície limpa.
- Elementos vivos espalhados: vaga-lumes, vultos, bichos, pequenos brilhos.

## 7. O que levar para o Ecos do Além

1. **Escuridão quase total** com pouquíssima luz — a regra dos 5 %.
2. **Base fria e dessaturada + luz quente pontual.**
3. **Personagem pequeno** diante de um ambiente grande.
4. **Pixel art fina com sombreado suave**, não pixelão.
5. **Luz de alcance curto**, que esconde mais do que revela.

E o que **muda por episódio**: a cor dessa luz e da base, conforme a cultura.
Exemplo — Yuki-onna: base `#0a1420` (azul gelo), luz `#dce8f5` (lua na neve).
La Llorona: base `#140a14` (roxo noturno), luz `#e8a040` (vela).
