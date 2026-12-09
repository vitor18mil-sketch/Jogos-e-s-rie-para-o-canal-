# Lista completa de sprites — Jogo do Álbum de Figurinhas

Feita em 09/12/2026, depois da Etapa 1. É tudo o que o jogo precisa de imagem, da etapa atual até a Etapa 5 do
`PLANO.md`. Ordem de prioridade: **P1** (agora, deixa o jogo inteiro no mesmo estilo), **P2** (colecionáveis),
**P3** (quarto), **P4** (melhorias da lojinha), **P5** (eventos e estações).

---

## 0. Regras que valem para TODAS as imagens

**Estilo**
- Pixel art em 16 bits, com cores quentes de bairro brasileiro de infância (anos 90 / 2000), alegre e aconchegante.
- Referência de qualidade: jogos de fazenda e vida tranquila vistos de cima. **Não copiar** nada de jogo existente.
- Contorno escuro **colorido** (marrom-escuro `#2b1d14` ou tom escuro da própria cor), nunca preto puro em tudo.
- Luz vindo de cima à esquerda; sombra própria do objeto pode existir, mas **sem sombra no chão** (o jogo desenha a
  sombra redonda embaixo de cada coisa).
- Base da arte que já existe: a lojinha por dentro (`img/loja.png`), a fachada do Mercadinho e o menino de camiseta
  amarela. **Tudo novo tem que combinar com eles** (mesmo tamanho de pixel, mesma saturação, mesmo contorno).

**Câmera**
- Visão **3/4 de cima** (vê o chão e a frente das coisas, paredes retas). **Não** é isométrico (nada de chão em losango).
- Personagens sempre de corpo inteiro, virados para a câmera nas poses de frente.

**Fundo e arquivo**
- Fundo **magenta puro `#FF00FF`**, chapado, sem degradê, sem sombra no fundo. (O "transparente" das IAs costuma vir
  com xadrez falso ou borda suja.)
- Final em PNG. Uma **folha por personagem/grupo**, quadros em grade alinhada (todas as células do mesmo tamanho,
  pés na mesma linha).
- Sem texto escrito na arte (só onde estiver indicado, ex.: placa da loja). **Sem marcas reais** (nada de logotipos,
  nomes de produtos ou personagens de TV de verdade).

**Tamanhos (em pixels do jogo, depois de reduzido)**
| Coisa | Altura / tamanho |
|---|---|
| Quadrado do chão (tile) | 16 × 16 |
| Menino protagonista | 33 px de altura (já existe) |
| Outras crianças | 30–34 px |
| Adultos | 40–44 px |
| Idosos | 38–42 px (um pouco curvados) |
| Cachorro / gato | 14–18 px de altura |
| Porta de casa | ~18 × 32 |
| Casa pequena | ~112 × 104 |
| Casa grande / comércio | ~140 × 100 a 160 × 120 (a fachada do Mercadinho tem 139 × 100) |
| Interior de cômodo | 196 × 186 (igual à loja) |
| Item na mão ou no chão | 8–16 px |
| Ícone de interface | 32 × 32 |
| Figurinha (arte do cartão) | 48 × 64 |
| Retrato para conversa | 64 × 64 |

**Animação (padrão para personagens)**
- **Andar:** 4 quadros por direção, em 3 direções: **frente, costas, lado direito**. O lado esquerdo o jogo espelha
  (só desenhar esquerda à parte se a pessoa tiver algo de um lado só, como bolsa ou regador).
- **Parado:** 2 quadros (respiração leve: o tronco desce 1 pixel).
- Ações: o número de quadros está em cada personagem.

**Nome dos arquivos** (para o jogo achar sozinho)
`nome_acao_direcao_quadro.png`, tudo minúsculo e sem acento. Ex.: `bia_andar_frente_0.png`, `cida_regar_dir_1.png`.
O protagonista continua com o prefixo `k_` que já existe (`k_frente_0.png` etc.).

---

## 1. PERSONAGENS

### 1.1 Protagonista — o menino (JÁ EXISTE, falta completar) — P1
Camiseta amarela, bermuda azul-acinzentada, chinelo, cabelo castanho curto, pele clara bronzeada.
Já tem: andar 4 direções, andar carregando caixa 4 direções, varrer (frente e costas), repor (costas).

Falta:
| Ação | Direções | Quadros | Uso no jogo |
|---|---|---|---|
| 2º quadro de passada de lado (andar lado mais fluido) | lado | +2 | andar |
| Parado respirando | frente, costas, lado | 2 | quando não anda |
| Andar segurando saquinho de pão | 3 | 4 | bico do pão |
| Andar segurando sacola de encomenda | 3 | 4 | bico da encomenda |
| Andar segurando regador | 3 | 4 | bico da Dona Cida |
| Regar (inclinando o regador, água caindo) | frente, lado | 3 | regar vaso |
| Atender no balcão (estende a mão, recebe dinheiro) | costas | 3 | atender cliente |
| Pegar caixa do chão (abaixa e levanta) | frente, lado | 3 | estoque |
| Entregar algo (estende o braço) | lado, costas | 2 | entregar pão/encomenda |
| Andar de bicicleta (bike vermelha) | 3 | 4 | prêmio Bike |
| Chutar bola | 3 | 3 | bola na praça |
| Segurar pipa (olhando para cima, linha na mão) | frente | 2 | prêmio Pipa |
| Andar de patinete | 3 | 4 | prêmio futuro (P5) |
| Abrir pacotinho (rasga e olha) | frente | 4 | animação na banca |
| Ler gibi sentado | frente | 2 | quarto (P3) |
| Dormir na cama | — | 2 | quarto (P3) |
| Comemorar (pula com braço para cima) | frente | 3 | figurinha especial, álbum completo |
| Triste / cansado (ombros caídos) | frente | 2 | sem dinheiro, 22h |
| Retrato para conversa: feliz, surpreso, triste, pensativo | — | 4 | balões de fala |

### 1.2 Família — P1
**Mãe** (adulta, ~42 px): cabelo preto preso em rabo, vestido simples estampado azul ou camiseta e saia, avental
listrado do mercadinho, chinelo. Simpática, mão na cintura.
- Andar 3 direções × 4; parado 2; atrás do balcão atendendo (costas e frente) 3; arrumando prateleira 3;
  chamando na janela (só busto, acenando) 2; retrato: sorrindo, bravinha ("já pra dentro!"), orgulhosa.

**Pai** (adulto, ~44 px): bigode, cabelo curto grisalho nas laterais, camisa de botão xadrez de manga curta, calça
jeans, chinelo ou bota de trabalho, lápis atrás da orelha.
- Andar 3 × 4; parado 2; carregando caixa grande nos ombros 3 × 4; fazendo contas num caderno (sentado à mesa) 2;
  descarregando caminhão (P4) 3; retrato: contente, preocupado com as contas, rindo.

### 1.3 Crianças da praça — P1
Precisam ser **as mesmas cores que já estão no jogo**:
| Nome | Pele | Cabelo | Roupa | Detalhe |
|---|---|---|---|---|
| **Bia** | morena (`#c98b5a`) | preto, comprido e solto | camiseta rosa (`#ff6f91`), short roxo (`#8e5bd6`), tênis branco | coleciona tudo, sempre com o álbum embaixo do braço |
| **Juninho** | clara (`#f2c29b`) | castanho-claro (`#8a5a3c`) | camiseta verde (`#7ed36f`), bermuda cinza (`#4a4f57`), tênis vermelho | sardento, guloso, bolso cheio de figurinha repetida |
| **Tavinho** | marrom (`#8a5a3c`) | preto, cacheado (pode usar o menino do Muse) | camiseta azul-clara (`#6ad1e3`), short vermelho (`#e23d3d`), tênis branco | fanático por futebol, joelho ralado |

Cada um: andar 3 × 4; parado 2; falar (gesticula) 2; chutar bola 3; mostrando figurinha (estende a mão com o cartão) 2;
comemorar 3; triste 2; retratos: feliz, surpreso, pensativo, bravo.

### 1.4 Adultos do bairro — P1
| Nome | Onde | Visual | Ações |
|---|---|---|---|
| **Seu Zé** (~42 px) | banca de jornal | senhor gordinho, bigode grosso castanho, cabelo castanho ralo, camisa azul de botão, óculos na ponta do nariz | parado atrás do balcão da banca 2; entregando pacotinho 3; lendo jornal 2; piscando 2; retratos: simpático, surpreso, rindo |
| **Dona Rita** (~40 px) | doceria | senhora, cabelo grisalho (`#d0cbc4`) em coque, vestido rosa (`#ff8fb1`), avental branco, sapato escuro | andar 3 × 4; parada na porta 2; entregando doce 3; mexendo panela (P5) 3; retratos: carinhosa, rindo, preocupada |
| **Dona Cida** (~38 px) | casa rosa perto da banca | idosa magrinha, cabelo branco curto com lenço florido, óculos, vestido verde-água, sandália, um pouco curvada | parada na porta 2; acenando 2; mão nas costas (dor) 2; regando 3 (quando ela mesma rega); retratos: agradecida, cansada |
| **Seu Nonato** (~44 px) | casa verde, em cima à direita | senhor alto, careca com bigode branco, regata branca, bermuda bege, chinelo, rádio de pilha na mão | parado na porta 2; recebendo pão 2; ouvindo rádio 2; retratos: sério, rindo |
| **Dona Lurdes** (~42 px) | casa lilás, embaixo à direita | mulher de meia-idade, cabelo ruivo cacheado curto, bobes no cabelo de manhã, camisola/robe florido, pantufa | parada na porta 2; acenando 2; pegando encomenda 2; retratos: animada, fofoqueira (cochichando) |

### 1.5 Clientes do mercadinho (genéricos) — P1
6 adultos diferentes, ~40–44 px, cada um com: andar 3 × 4, pegar da prateleira (estica o braço, costas) 3,
esperar no balcão batendo o pé (costas) 2, pagar (estende dinheiro, costas) 2, sair satisfeito com sacolinha 3 × 4,
reclamar "acabou!" (mãos abertas) 2.
1. Senhora de vestido florido com sacola de feira de palha.
2. Homem de boné, camiseta de trabalho manchada de tinta (pintor).
3. Mãe jovem com cabelo preso e bebê de colo (bebê parado no braço).
4. Senhor de bigode, camisa social, chinelo e jornal debaixo do braço.
5. Moça estudante de mochila e uniforme de escola (camiseta branca, calça azul).
6. Trabalhador de macacão azul com capacete na mão.

### 1.6 Personagens futuros
| Personagem | Etapa | Visual e ações |
|---|---|---|
| Motorista do atacado | P4 | homem de boné e colete, andar 3 × 4, descarregando caixas 3 |
| Caminhãozinho de entrega (genérico, sem marca) | P4 | 3/4 de cima, ~64 × 40, parado e andando 2 quadros |
| Padeiro da padaria | P5 (rua de cima) | touca e avental brancos, bigode, entregando pão 2 |
| Sorveteiro | P5 | carrinho de sorvete (tipo freezer com guarda-sol), empurrando 3 direções × 4 |
| Criança nova no bairro | P5 | menina de óculos e tranças, andar 3 × 4, tímida 2 |
| Professora da escola | P5 | óculos, coque, blusa social, parada 2 |
| Carteiro | P5 | uniforme amarelo e azul genérico, bolsa de couro, andar 3 × 4 |

### 1.7 Animais — P1 (vida no bairro)
| Animal | Tamanho | Animações |
|---|---|---|
| Cachorro vira-lata caramelo | ~18 px | andar 3 × 4, sentado 2, dormindo 2, abanando rabo 2, latindo 2 |
| Gato malhado | ~14 px | andar 3 × 4, dormindo no muro 2, se lambendo 2 |
| Passarinhos (sabiá, bem-te-vi) | ~6 px | voando 2, pousado ciscando 2 |
| Pombos | ~8 px | andando 2, voando 2 |
| Borboletas (3 cores) | ~5 px | voando 2 |
| Galinha (quintal) | ~10 px | ciscando 2, andando 2 |

---

## 2. BAIRRO (rua, casas e enfeites)

> **Importante:** hoje o bairro de fora é desenhado pelo código e destoa da lojinha. Esta parte faz o jogo inteiro
> ficar no mesmo estilo. Tudo na mesma escala do menino de 33 px (as casas atuais são pequenas demais para ele).

### 2.1 Chão (tiles 16 × 16, que se encaixam lado a lado) — P1
- **Rua de paralelepípedo** (pedras irregulares cinza): centro, 4 bordas, 4 cantos, cruzamento. 3 variações do centro.
- **Meio-fio** (pedra clara): horizontal, vertical, cantos internos e externos.
- **Calçada** de cimento com rachaduras e matinho saindo: centro (3 variações), bordas, cantos.
- **Faixa de pedestre** (listras brancas gastas): horizontal e vertical.
- **Grama**: 4 variações, com florzinhas, com tufo alto, borda grama–calçada e grama–terra.
- **Terra batida da praça** (bege-areia): centro (3 variações), bordas com grama.
- **Bueiro** e **tampa de esgoto**.
- **Poça d'água** (para dia de chuva, P5): 2 tamanhos, com reflexo animado 2 quadros.

### 2.2 Construções (cada uma com versão DIA e NOITE com janelas acesas) — P1
| Construção | Tamanho aprox. | Detalhes |
|---|---|---|
| **Casa do menino** | 112 × 110 | parede azul-clara, telhado de telha colonial vermelha, porta de madeira, 2 janelas com grade, vaso de samambaia, muro baixo com portão |
| **Mercadinho da Esquina** | 139 × 100 | **já existe**. Falta: versão com porta de aço meio aberta (de manhã cedo) |
| **Banca do Seu Zé** | 64 × 64 | banca de metal verde, toldo listrado vermelho e branco, revistas e gibis pendurados (capas inventadas, sem marca), pacotinhos de figurinha no balcão. Versões: aberta e fechada |
| **Doceria da Dona Rita** | 112 × 104 | casa rosa, toldo listrado rosa e branco, vitrine com bolos e potes de bala, placa sem texto (só desenho de bolo). Versões: aberta e fechada |
| **Casa da Dona Cida** | 120 × 110 | parede rosa-clara, muro com plantas, 4 vasos na frente (ver 2.3), cadeira de balanço na varanda |
| **Casa do Seu Nonato** | 112 × 110 | parede verde, varanda com rede, rádio na janela |
| **Casa da Dona Lurdes** | 100 × 96 | parede lilás, varal com roupas coloridas no quintal, janela com cortina de renda |
| **Casa amarela** (vizinho) | 100 × 96 | sobrado simples, grade no portão, cachorro deitado (ver 1.7) |
| **Padaria** (rua de cima) | 150 × 110 | P5. Fachada de azulejo branco, vitrine com pães, porta larga |
| **Escola** (rua de cima) | 220 × 130 | P5. Muro pintado com desenhos de criança, portão verde, bandeira do Brasil |
| **Atacado / depósito** | 160 × 110 | P4. Portão grande de garagem, caixas empilhadas na frente |

### 2.3 Enfeites do bairro (com colisão: o menino não atravessa) — P1
| Objeto | Tamanho | Estados / animação |
|---|---|---|
| Mangueira (árvore grande) | 48 × 64 | folhas balançando 2 quadros; com mangas (P5, verão) |
| Ipê amarelo florido | 40 × 56 | flores caindo 2 quadros |
| Árvore comum da praça | 32 × 48 | balanço 2 quadros |
| Coqueiro / palmeira | 32 × 64 | — |
| Poste de luz (concreto, braço curvo) | 12 × 48 | lâmpada apagada e acesa |
| Fios elétricos entre postes | faixa | — |
| Banco de praça de madeira | 32 × 16 | — |
| Fonte da praça (redonda, de pedra) | 64 × 40 | água jorrando 4 quadros |
| Lixeira laranja de rua | 10 × 16 | — |
| Orelhão (telefone público, genérico) | 16 × 32 | — |
| Caixa de correio no muro | 8 × 10 | — |
| Vaso de planta — **murcho** | 12 × 14 | folhas amarelas caídas |
| Vaso de planta — **regado** | 12 × 14 | verde com flor (4 cores de flor) |
| Arbustos e canteiros de flores | 16 × 16 | 3 tipos |
| Muro baixo de tijolinho | tiles | reto, canto, com portão |
| Cerca de madeira | tiles | reta, canto |
| Varal com roupas | 48 × 24 | roupas balançando 2 quadros |
| Bicicleta encostada no muro | 24 × 16 | — |
| Carro antigo estacionado (genérico, sem marca) | 48 × 32 | 2 cores |
| Placa de rua (sem nome real) | 10 × 24 | — |
| Bandeirinhas de festa junina | faixa | P5 |
| Pipa presa no fio | 12 × 12 | balançando 2 quadros (enfeite) |

---

## 3. INTERIORES

### 3.1 Mercadinho por dentro — JÁ EXISTE (`img/loja.png`, 196 × 186)
Faltam peças soltas para o jogo mostrar mudanças:
| Peça | Estados | Uso |
|---|---|---|
| Prateleira baixa | **5 estados**: vazia, 25%, 50%, 75%, cheia | hoje só tem vazia e cheia |
| Caixas do estoque | 1, 2, 3, 4+ caixas empilhadas | mostra quanto estoque tem |
| Sujeira no chão | 3 tipos: pegada de barro, papel de bala, folhas | varrer |
| Cesto de pães no balcão | cheio e vazio | bico do pão |
| Sacola de encomenda no balcão | 1 | bico da encomenda |
| Caixa registradora | fechada e com gaveta aberta (2 quadros) | atender |
| Notas e moedinhas no balcão | 1 | atender |
| Brilho de "limpinho" | 3 quadros | chão limpo |

### 3.2 Melhorias da lojinha (P4) — interior e fachada em 3 fases
- **Fase 1:** a loja atual.
- **Fase 2:** + geladeira de bebidas nova, + prateleira alta, + balança de feira, + piso novo.
- **Fase 3:** + vitrine de doces, + freezer de sorvete, + segunda porta, + letreiro novo com luz.
- Peças soltas de cada melhoria (para aparecer quando comprar):
  - geladeira (vazia e cheia);
  - prateleira alta (5 estados de cheia);
  - vitrine de doces (vazia e cheia);
  - freezer de sorvete;
  - balança;
  - cesto de frutas (vazio e cheio).

### 3.3 Quarto do menino (P3) — 196 × 186, versão dia e noite
- Peças soltas que o jogador pode mover:
  - cama (arrumada e bagunçada);
  - guarda-roupa;
  - mesa de estudo com cadeira;
  - luminária;
  - tapete redondo;
  - janela (dia, tarde e noite);
  - baú de brinquedos.
- **Estante de gibis:** 5 estados (vazia até lotada).
- **Estante de bonequinhos:** 5 estados (vazia até lotada).
- **Quadro de cortiça** com as cartelas de prêmio presas.
- **Pôsteres originais, sem marcas:** time de futebol inventado, foguete, dinossauro e banda inventada.
- **Prêmios no quarto:** bola, bicicleta, pipa na parede, patinete e videogame (genérico, sem marca).
- Prateleira com álbuns: 1, 2, 3, 4 e 5 álbuns.

### 3.4 Banca do Seu Zé por dentro (cena da compra) — P1
- Cena 240 × 180 em visão de frente: Seu Zé atrás do balcão, parede de revistas e gibis, varal de pacotinhos.
- Versões de dia, de fim de tarde e de "lote novo" (caixa nova no balcão).

### 3.5 Doceria por dentro (opcional) — P5
- Cena 240 × 180: balcão de vidro com doces, Dona Rita, potes de bala, bolo na cúpula.

---

## 4. ITENS E ÍCONES

Cada item em **dois tamanhos**: 16 × 16 (no chão ou na mão) e 32 × 32 (ícone da interface).

### 4.1 Já usados no jogo — P1
| Item | Descrição |
|---|---|
| Moeda | dourada, com brilho (girando 4 quadros) |
| Pacotinho de figurinha — álbum 1 | envelope amarelo-laranja com estrela, serrilhado em cima (fechado e rasgado) |
| Verso da figurinha | padrão azul listrado |
| Saquinho de pão | papel pardo com pão francês aparecendo |
| Sacola de encomenda | sacola plástica vermelha cheia |
| Regador | metal azul |
| Jornal dobrado | sem texto legível |
| Bolinha de gude azul | missão do Tavinho |
| Figurinha perdida | brilhando no chão |
| Bala de coco | embrulhada em papel |
| Chiclete com figurinha | embalagem rosa |
| Caixa de estoque | papelão fechado |
| Vassoura e pá de lixo | já existem; fazer o ícone |
| Bola de couro, bicicleta e pipa | prêmios; fazer os ícones |

### 4.2 Colecionáveis novos — P2
- **Pacotinhos dos álbuns novos** (um para cada tema, cores diferentes): Bichos, Carros, Espaço e Dinossauros.
- **Gibis com capas originais inventadas** (8 capas), em edição normal e edição limitada (com borda dourada e selo):
  1. herói que é um mecânico;
  2. turma de detetives da rua;
  3. robô atrapalhado;
  4. menina astronauta;
  5. bicho falante da floresta;
  6. time de futebol de várzea;
  7. caça ao tesouro no sítio;
  8. pirata de rio.
- **Ovo de chocolate com brinquedo**, embalagem genérica: fechado, aberto ao meio e a cápsula com o brinquedo.
- **Bonequinhos (série 1, 8 bonecos originais),** cada um em 16 × 16 e 32 × 32:
  1. dinossauro de capacete;
  2. astronauta gato;
  3. robozinho;
  4. sapo goleiro;
  5. tartaruga skatista;
  6. pinguim chef;
  7. coruja leitora;
  8. bonequinho raro dourado.
- **Salgadinho com cartinha** (embalagem genérica de pacote de salgadinho) e **cartinhas para bafo**: verso e 12
  frentes originais com bichos do Brasil (onça, tucano, arara, mico-leão, boto, capivara, tamanduá, lobo-guará, tatu,
  jabuti, sucuri, ema).

### 4.3 Interface — P1
- **Relógio:** sol nascendo, sol, pôr do sol, lua.
- **Botões e indicadores:** botão de missões (prancheta), mochila, seta "!" de interação, balão de fala (moldura em
  9 pedaços), coraçãozinho de amizade (cheio e vazio), estrelinha de raridade, selo "NOVA!" e selo "Repetida".

---

## 5. FIGURINHAS DO ÁLBUM 1 "Memórias da Infância" (arte nova, 48 × 64 cada) — P2
Hoje são desenhos simples de 12 × 12. Refazer com moldura e fundo da cor da página.

| # | Página | Nome | Raridade |
|---|---|---|---|
| 1 | Desenhos da TV (azul) | Robozão | comum |
| 2 | Desenhos da TV | Gata Estrela | comum |
| 3 | Desenhos da TV | Dino Dentinho | comum |
| 4 | Desenhos da TV | Capitão Bigode | comum |
| 5 | Desenhos da TV | Abelha Zum | rara |
| 6 | Desenhos da TV | Foguete Zás | **especial** |
| 7 | Brinquedos (laranja) | Pião | comum |
| 8 | Brinquedos | Bolinha de Gude | comum |
| 9 | Brinquedos | Ioiô | comum |
| 10 | Brinquedos | Peteca | comum |
| 11 | Brinquedos | Pipa | rara |
| 12 | Brinquedos | Carrinho de Rolimã | rara |
| 13 | Copa (verde) | Bola | comum |
| 14 | Copa | Chuteira | comum |
| 15 | Copa | Bandeirinha | comum |
| 16 | Copa | Luva do Goleiro | comum |
| 17 | Copa | Camisa 10 | rara |
| 18 | Copa | Taça Dourada | **especial** |
| 19 | Doces (rosa) | Pirulito | comum |
| 20 | Doces | Chiclete de Bola | comum |
| 21 | Doces | Paçoca | comum |
| 22 | Doces | Brigadeiro | comum |
| 23 | Doces | Pé de Moleque | rara |
| 24 | Doces | Algodão-Doce | rara |

- "Desenhos da TV" são personagens **inventados**, sem semelhança com desenhos reais.
- **Raras:** borda prateada.
- **Especiais:** borda dourada e fundo brilhante.
- **Álbuns futuros (P2/P5):** Bichos, Carros, Espaço e Dinossauros, cada um com 24 figurinhas.

### 5.1 Cartelas de prêmio (imagem quadrada que vira quebra-cabeça) — P2
| Cartela | Tamanho | Grade | Pedaços |
|---|---|---|---|
| Bola de Couro | 64 × 64 | 2 × 2 | 4 |
| Bicicleta | 96 × 96 | 3 × 3 | 9 |
| Pipa | 64 × 64 | 2 × 2 | 4 |
| Patinete | 96 × 96 | 3 × 3 | 9 |
| Videogame | 96 × 96 | 3 × 3 | 9 |

Cada uma é o prêmio sobre fundo de céu de fim de tarde.

---

## 6. EFEITOS (pequenas animações) — P1 a P5
| Efeito | Quadros | Etapa |
|---|---|---|
| Brilho de item escondido | 4 | P1 |
| Poeirinha da vassoura | 3 | P1 |
| Gotas de água do regador | 3 | P1 |
| Moedinha subindo "+1" (sem número, só a moeda) | 4 | P1 |
| Brilho de figurinha especial (arco-íris) | 6 | P2 |
| Vaga-lumes da noite | 2 | P1 |
| Fumaça de chaminé / panela | 4 | P5 |
| Chuva (gotas caindo) e respingo no chão | 4 + 3 | P5 |
| Fogueira de festa junina | 4 | P5 |
| Fogos de artifício (Ano-Novo) | 6 | P5 |
| Luzinhas de Natal piscando | 2 | P5 |
| Folhas secas voando (outono) | 3 | P5 |

---

## 7. EVENTOS E ESTAÇÕES (P5)
- **Festa junina na praça:**
  - bandeirinhas, barraca de pescaria, barraca de quentão e pipoca, fogueira;
  - mastro de São João;
  - roupas caipiras para as 3 crianças e o menino (camisa xadrez, chapéu de palha, vestido de chita).
- **Natal:** pisca-pisca nas casas, árvore de Natal na praça, presépio na janela da Dona Cida, gorro no Seu Zé.
- **Dia de chuva:** guarda-chuvas para os adultos, capa de chuva para o menino, poças d'água.
- **Sábado de lote novo:** caixa de figurinhas chegando na banca e fila de crianças.

---

## 8. Ordem sugerida para gerar
1. **Bairro no estilo da loja (2.1, 2.2 e 2.3).** É o que mais muda o visual.
2. **Crianças, adultos do bairro e família (1.2, 1.3 e 1.4).**
3. **Clientes da loja (1.5), peças soltas da loja (3.1) e o que falta do menino (1.1).**
4. **Itens e ícones (4.1 e 4.3) e animais (1.7).**
5. **Figurinhas e cartelas (5)** e o resto da P2.
6. **Quarto (P3), melhorias da loja (P4) e eventos (P5).**

## 9. Modelo de pedido (copiar e trocar a parte do personagem)
> Folha de sprites em pixel art 16 bits, mesmo estilo e tamanho de pixel do menino de camiseta amarela e da lojinha
> que já estão no jogo. Visão 3/4 de cima (não isométrica). Fundo magenta puro #FF00FF chapado, sem sombra no fundo.
> Contorno marrom-escuro. Sem texto e sem marcas reais.
> PERSONAGEM: [descrição da tabela]. Altura: [tamanho] px.
> QUADROS em grade alinhada, pés na mesma linha: linha 1 andar de frente (4 quadros); linha 2 andar de costas (4);
> linha 3 andar de lado virado para a direita (4); linha 4 parado respirando (2); linha 5 [ações da tabela].

## 10. Avisos para quem encaixar as imagens no jogo
- O jogo procura as imagens em `img/` pelo nome. Ao trocar uma imagem, manter o nome. Ao criar uma nova, avisar qual é.
- **Trocar o bairro desenhado por código pelas imagens novas exige mudar o código**: as posições das casas,
  as colisões e o tamanho do menino lá fora (hoje ele tem ~20 px na rua e 33 px na loja).
- Manter a chave do save `album-figurinhas-v1` e o atalho de testes `?teste`.
