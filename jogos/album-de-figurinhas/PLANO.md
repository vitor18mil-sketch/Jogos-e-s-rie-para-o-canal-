# Plano do jogo (nova direção, 08/12/2026)

Combinado com o criador. Pode mudar depois. Regra de ouro continua: **nada fora da realidade (sem magia)**
e **nada de marcas ou personagens reais** (tudo original).

## Ideia central
Você é uma criança num bairro brasileiro. A família tem uma **lojinha bem básica** (mercadinho/armarinho de
bairro). Você ajuda nela, ganha dinheiro com **vários serviços espalhados pelo bairro** e gasta com o que gosta:
**figurinhas, gibis, ovos com brinquedo**. A lojinha cresce aos poucos e o **quarto vira o seu "museu"**.

- A coleção é **um extra importante**, não o foco único (como o museu e a pesca no Stardew).
- O jogador **escolhe o que fazer no dia**: não fica preso num lugar só.
- Objetivo de design: **vontade de jogar cada vez mais** ("só mais um dia").

## 1. Lojinha da família (cresce com você)
- Começo: balcão, poucas prateleiras, poucos produtos.
- Ajudar quando quiser: atender, repor prateleira, buscar **entregas** (caminhão/atacado), mas **não toda hora**.
- Parte do lucro vira **comissão/mesada**; o resto paga **melhorias**: prateleiras, geladeira, balcão, vitrine...
- Cada melhoria traz produtos e clientes novos.

## 2. Serviços espalhados pelo bairro
- Exemplos: entregar jornal/pão de manhã, regar plantas da vizinha, passear com cachorro, ajudar na feira,
  lavar bicicleta, levar recado.
- Cada um tem pagamento, horário e pode depender da amizade com quem pede.

## 3. Colecionáveis (várias opções de compra)
- **Vários álbuns** de temas diferentes (Copa, Bichos, Carros, Espaço, Dinossauros...), preços e raridades próprios;
  álbum novo sai de tempos em tempos.
- **Gibis/HQs**: edições normais e de **edição limitada** (saem num dia e acabam). Dá para ler no quarto.
- **Ovos de chocolate com brinquedinho**: séries de bonequinhos para completar.

## 4. Quarto
- Arrumar e decorar (mover móveis, pôsteres).
- **Estante de gibis** (reler), **estante de bonequinhos**, ver a coleção (álbuns completos, % de cada série).
- Brincar com os brinquedos (pequenas brincadeiras).

## 5. O que prende o jogador
- **Meta perto (hoje):** mais um pacotinho, fechar a entrega, terminar um serviço.
- **Meta do meio (semana):** gibi limitado de sábado, completar uma página, juntar para a geladeira da loja.
- **Meta longe (meses de jogo):** lojinha transformada, todos os álbuns, quarto dos sonhos.
- **Surpresas:** clientes novos, festa junina, Natal, lote raro, criança nova no bairro.
- **"Amanhã vai ter..."**: sempre algo esperando no dia seguinte.

## Melhoria nº 1: dinheiro está fácil demais (diagnóstico de 08/12)
Simulação (2.000 partidas): completar o álbum leva ~25 pacotes = ~101 moedas, e vender as repetidas desses pacotes
devolve ~104. **Os pacotes se pagam sozinhos.** Além disso, dá para dormir às 7h e ganhar mesada sem limite.
Proposta: venda de repetidas bem mais barata (comum ½, rara 1, especial 3); repetida vale mais na troca do que na
venda; dormir só a partir das 18h; mesada semanal (sábado) no lugar da diária; pacote a 5; dinheiro principal vem
de serviços e da lojinha. Meta: álbum completo em ~10–14 dias de jogo. Conferir com nova simulação.

## Etapas (cada uma numa sessão nova, sempre jogável ao fim)
1. **Base da economia:** lojinha básica + 2–3 serviços + correção do dinheiro fácil (melhoria nº 1). **FEITA em 09/12/2026** (ver abaixo).
2. **Colecionáveis:** loja do Seu Zé com 2–3 álbuns + gibis (com edição limitada) + ovos com brinquedinho.
3. **Quarto:** estantes, ver coleção, arrumar, brincar.
4. **Melhorias da lojinha** + entregas + mais serviços.
5. **Eventos, estações e surpresas** (festa junina, Natal, chuva, criança nova).

O que já existe (trocas, doceria, missões, bike, bola, pipa, cartelas) continua e se encaixa nesse plano.

## Etapa 1 feita (09/12/2026)
- **Mercadinho dentro do jogo principal**, ao lado da casa do menino (casa foi para x=4). Fachada e interior com a arte
  do criador (`img/`). Entra andando pela porta (7h–20h). Dentro, o menino é o sprite do ChatGPT (33 px); fora continua
  o boneco desenhado no código (igualar depois).
- **Regra da fonte:** prateleira (8) só enche com caixa do estoque (8 por caixa); cliente só leva o que tem na
  prateleira (1–2, 2 moedas cada, vai pro **caixa da loja**); à noite o pai compra caixas no atacado (10 cada, estoque
  até 56) com o dinheiro do caixa. Sua comissão sai do caixa.
- **Clientes:** chegam a cada ~12–26 min de jogo (mais devagar com chão sujo), 35% sujam o chão. Com você dentro,
  aparecem andando (o menino recolorido em 5 roupas) e esperam no balcão: "Atender". Se demorar ~50 min, a mãe atende
  (sem comissão). Fora da loja, a venda é simulada (a prateleira esvazia e o chão suja).
- **Comissão:** 1 moeda a cada 4 clientes atendidos + 1 de capricho (loja limpa e prateleira com produto às 20h),
  paga de manhã com o resumo do dia. **Mesada só no sábado:** 2 por dia ajudado (atendeu 3 ou repôs), máx. 10.
- **Bicos:** pão da manhã (seg–sáb, até 10h, 3 casas, +1 cada); plantas da Dona Cida (seg/qua/sex, 8h–18h,
  4 vasos, +2); encomenda (seg–sáb, 11h–18h, usa 3 produtos da prateleira, +1 de gorjeta, destino roda entre
  Dona Rita, Seu Nonato e Dona Lurdes). Lista no botão "Missões" (agora janela "Hoje").
- **Dinheiro mais difícil:** pacote 5; só o 1º pacote é grátis (dia 1); repetida vende comum ½ (de 2 em 2), rara 1,
  especial 3, pedaço 1; missões pagam 1–3; álbum completo 30; dormir só depois das 18h.
  Simulação: álbum custa ~71 moedas líquidas (24,7 pacotes). Meta ~8–12 dias; **ajustar após o teste do criador.**
- Corrigidos os 3 problemas da demo: bloqueio da prateleira baixa ([118,80,152,98] + desenho por profundidade),
  tela cheia na loja (é a mesma do jogo), tela cheia agora tenta virar para deitado (`screen.orientation.lock`).
  Se o app do Claude não deixar, abrir o link no Chrome.
- Testes: `index.html?teste` expõe `window.T` (estado e funções) para testes automáticos.
