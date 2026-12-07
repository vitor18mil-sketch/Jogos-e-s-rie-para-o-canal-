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

## 7. Sistema de diálogo (referência confirmada pelo criador)

Analisado em 13 s de gameplay. **É assim que o Ecos do Além vai mostrar as falas.**

**A ideia central: dois níveis de desenho.**

| Onde | Estilo |
|---|---|
| No mundo, andando e explorando | **Pixel art** (sprite pequeno, 1/8 da tela) |
| Na hora do diálogo | **Retrato ilustrado**, desenhado à mão, grande e detalhado |

Os retratos **não são pixel art**: são ilustrações com traço limpo e sombreado
suave, bem mais bonitas e expressivas que o sprite. É o momento em que o
público vê o personagem de perto.

**Montagem da tela durante a fala:**
- A cena continua rodando ao fundo, **escurecida e um pouco dessaturada**.
- O sprite em pixel art **permanece visível** no cenário, no meio da tela.
- **Dois retratos**, um em cada canto inferior, cortados pela borda do quadro.
  Ocupam cerca de metade da altura da tela — bem grandes.
- **Caixa de fala** no centro-baixo: cinza escuro `#212121`, cantos
  arredondados, **levemente inclinada** (uns 3°, não é retângulo reto) — isso
  tira o ar de "menu de jogo" e dá um toque artesanal.
- **Placa com o nome** encaixada acima e à direita da caixa, como uma etiqueta
  separada. Fonte serifada em **versalete** (SAMUEL), clara (`#dfdfda`).
- **Texto** em fonte serifada clara, surgindo letra por letra (efeito máquina de
  escrever).

**O detalhe que mais importa:** o personagem **que está falando aparece
iluminado e colorido**; o que está ouvindo fica **escurecido e sem cor**. É
assim que se sabe quem fala, sem precisar de seta nem de voz.

**Extra observado:** quando algo sobrenatural acontece, o retrato **se desfaz em
ruído colorido** (glitch esverdeado). Ótimo recurso para o canal.

## 8. O que levar para o Ecos do Além

1. **Escuridão quase total** com pouquíssima luz — a regra dos 5 %.
2. **Base fria e dessaturada + luz quente pontual.**
3. **Personagem pequeno** diante de um ambiente grande.
4. **Pixel art fina com sombreado suave**, não pixelão.
5. **Luz de alcance curto**, que esconde mais do que revela.

E o que **muda por episódio**: a cor dessa luz e da base, conforme a cultura.
Exemplo — Yuki-onna: base `#0a1420` (azul gelo), luz `#dce8f5` (lua na neve).
La Llorona: base `#140a14` (roxo noturno), luz `#e8a040` (vela).

---

## 9. Correção importante (descoberta ao construir o teste)

A medição da seção 1 — "menos de 5 % da tela iluminada" — levou a um erro na
primeira tentativa: fazer a cena **preta**. Preto não é escuridão.

Medindo a referência de novo, agora pela faixa intermediária:

| | Pixels visíveis mas escuros (brilho 10–70) |
|---|---|
| Referência (jogo) | **99,1 %** |
| 1ª tentativa nossa | **3,0 %** (o resto era preto puro) |

**A regra correta tem duas partes:**
1. Menos de ~0,5 % da tela acima de brilho 70 (os pontos de luz).
2. **Quase 100 % da tela entre 10 e 70** — tudo visível, num verde-azulado
   escuríssimo. **Nada em preto puro.**

Na prática: existe um "piso de luz" (`#0a1413`) abaixo do qual nada desce. O
cenário inteiro é legível; o que falta é *intensidade*, não *informação*.

## 10. Lições técnicas do primeiro teste

- Com câmera em 3/4 inclinada, **o horizonte fica acima do quadro**: o topo da
  tela é chão distante. Se o chão estiver pelado, parece vazio. A vegetação
  precisa alcançar toda a profundidade visível (~45 unidades).
- Névoa exponencial densa demais vira um véu uniforme e mata a profundidade.
  `FogExp2` em torno de 0.020 funcionou; 0.055 lavou a cena.
- Luz pontual forte perto de uma superfície clara **estoura** mesmo com ACES.
  Lampião: intensidade ~9, alcance 9, decaimento 1.7.
- O sprite não pode ser mais claro que o cenário, ou vira mancha. Tingir o
  material com `color: 0x8a8478` o integra.
- `DataTexture` lê de baixo para cima: inverter as linhas, ou o sprite sai de
  cabeça para baixo.
