# Ecos do Além — contexto do projeto

Leia isto no início de toda sessão. Responda sempre em português (Brasil).

## ESTADO ATUAL / PRÓXIMO PASSO (atualize ao avançar)
- Chave do Gemini (`GEMINI_API_KEY`, 53 caracteres, formato novo que começa com `AQ.`, NÃO `AIza`) **funciona**:
  testada de novo em 08/12/2026, lista os modelos de imagem (gemini-3-pro-image, gemini-3.1-flash-image,
  nano-banana-pro etc.). A nota antiga de "API_KEY_INVALID" estava errada. Em 07/12 outra sessão viu gerar
  imagem dar **HTTP 429 com limite 0 no Free Tier** (conta gratuita não gera imagem): pode precisar ativar o
  faturamento no projeto da chave (aistudio.google.com, pelo computador). Testar com 1 imagem antes.
- Próximo: `python3 ferramentas/gerar_imagens.py --listar` (confere chave e modelos), depois
  `python3 ferramentas/gerar_imagens.py episodios/01-corpo-seco-pedidos.json episodios/01-corpo-seco-imagens --versoes 3`.
  Testar primeiro com `--so 12 --versoes 1`. O script ainda não foi testado com a API real.
- Escolher a melhor versão de cada quadro (brilho 25–45, sem texto, personagem consistente) e montar o
  curta em quadros vivos (movimento procedural: respiração, lampião, neblina, câmera) seguindo
  `episodios/01-corpo-seco-quadros.md`. Base de efeitos: `teste/curta2d.py`.

## Outro projeto: Jogo do Álbum de Figurinhas (`jogos/album-de-figurinhas/`)
- Ideia do criador (PDF de 07/12/2026): colecionar figurinhas num bairro brasileiro de infância,
  pixel art de cima, celular em pé E deitado. Regra de ouro: nada fora da realidade (sem magia).
- Sem personagens/marcas reais: figurinhas e "Bonequinhos" (álbum 2) são originais (nada de Teen Titans/Panini).
- **Versão 0 pronta (08/12/2026):** `index.html` único, sem bibliotecas. Banca do Seu Zé (cena em canvas),
  pacotinho grátis por dia + 4 moedas cada, rasgar arrastando o dedo, revelar 4 figurinhas (comum/rara/especial,
  garantia de especial a cada 12 pacotes), álbum de 24 em 4 páginas, colar com animação, vender repetidas,
  dormir = mesada 10. Salva em localStorage. Publicado: https://claude.ai/artifact/RXNgzBbHipgrcjvN9k2SaV
  (slug c69901ec-7f73-4e42-82ce-2728ee4f9cb2; republicar com publish_files + base_version).
- **Versão 0.5 (08/12/2026):** aba Quarto + cartelas de prêmio. Pacote tem 60% de chance de trazer 1 pedaço
  (Bola 2×2 fácil; Bicicleta 3×3 difícil, peça 8 = pedal ★ com peso 0,2). Garantia: após 2 (bola) / 4 (bike)
  pedaços repetidos, o próximo é um que falta. Pedaço repetido vende por 2. Prêmio aparece no quarto.
  Versão publicada: 1796697713-0bf4. Em breve: Pipa, Patinete, Videogame; depois salgadinho com cartinhas
  (+ bafo) e ovo surpresa com bonequinhos na estante (sem marcas reais: nada de Kinder/Elma Chips/Tazos).
- **Parte 1a (08/12/2026), versão publicada 1796699666-1a6a:** bairro andável em canvas próprio (sem Phaser, decidido
  por leveza: um arquivo só). Mapa 36×30 tiles de 16 px (ruas em cruz, praça com fonte embaixo à esquerda, banca
  embaixo à direita, casa do jogador em cima à esquerda, doceria rosa em cima à direita). Joystick + botão A
  (WASD/setas + Espaço/E). Relógio 7h–22h (1 min de jogo = 0,5 s; pausa em menus), pôr do sol, noite com postes/
  janelas acesos, mãe chama às 21h30, às 22h vai para casa e dorme. Banca e quarto se entra andando (banca fecha 20h).
  Crianças Bia/Juninho/Tavinho andam na praça e só conversam; Dona Rita na porta da doceria ("em reforma").
- **Parte 1 completa (08/12/2026), versão publicada 1796734899-a109:**
  - Trocas: Bia 1×1 qualquer; Juninho 2 repetidas por 1 (ofertas mais raras); Tavinho 1×1 só Copa (pode ter especial).
    Ofertas novas por dia (sempre 1 que falta); 1 troca/dia por criança, 2 se amizade ≥ 3.
  - Doceria (Rita 8h–19h): bala de coco = 1 repetida (vai pro bolso), chiclete com figurinha = 2 repetidas.
  - Missões: 3 por dia sorteadas de 8 (jornal, bala p/ Juninho, figurinha perdida da Bia, bolinha do Tavinho, oi,
    pacote, colar 3, troca). Itens escondidos brilham no mapa. Botão "Missões" no canto da rua.
  - Rotina: crianças na praça 9h–19h. Prêmios: Bike (botão, velocidade 112 vs 64), Bola na praça (chutar/conduzir;
    crianças devolvem; passe recebido = +1 amizade), Pipa (3ª cartela 2×2; botão, só na praça de dia).
- **08/12 tarde, versão 1796739149-07e1:** botão "Tela cheia" (Fullscreen API) no HUD; deitado com altura < 560 px
  o HUD e as abas ficam por cima do jogo (bairro ocupa a altura toda).
- **Etapas combinadas (08/12):** 0) ajustes do que o criador sentir jogando; 2) salgadinho com cartinhas + bafo +
  ovo surpresa com bonequinhos na estante (álbum 2); 3) cartelas Patinete e Videogame + rua de cima (só de bike:
  escola, padaria); 4) sons reais, chuva, sábado de lote novo, festa junina, sorveteiro; 5) arte no Gemini (opcional).
  Cada etapa ~1–3% do limite semanal. Fazer cada uma em sessão nova.
- **NOVA DIREÇÃO (08/12 noite): ler `jogos/album-de-figurinhas/PLANO.md`.** Jogo vira "estilo Stardew" no bairro:
  lojinha da família que cresce, serviços espalhados, coleção como extra (vários álbuns, gibis limitados, ovos com
  brinquedo), quarto-museu. Substitui as "etapas combinadas" acima. Próximo: etapa 1 do PLANO (economia).
- **ARTE (08/12 noite):** decidido **jeito grátis**: o criador gera nos apps (ChatGPT, Gemini, Muse) e envia;
  Claude limpa magenta, pixeliza, completa quadros, anima e monta. NÃO usar a API do Gemini para imagem
  (a chave funciona, mas imagem pela API é paga à parte). Originais em `jogos/album-de-figurinhas/arte/originais/`.
  - Móveis: `mercearia-objetos-2.png` é a folha oficial (escala 1/7, `ferramentas/pixelizar_folha.py`).
  - Protagonista: menino do ChatGPT (camiseta amarela, bermuda azul, chinelo), 33 px de altura,
    `ferramentas/pixelizar_menino.py` (preserva olhos/traços finos) + `animar_menino.py` (passos de frente feitos à mão,
    esquerda = espelho). Tem andar 4 direções, caixa 4 direções, varrer. Falta: 2º quadro de passada de lado.
  - **DECIDIDO:** protagonista é o menino do ChatGPT. Menino do Muse (`menino-muse-andar.png`, cabelo cacheado)
    pode virar criança do bairro (ex.: Tavinho). Teste visual: `arte/teste/` (lojinha-teste.png, menino_lojinha.gif).
  - Lições do Stardew para o visual: sombra embaixo de tudo, chão com detalhe, contorno escuro colorido, árvores
    grandes passando na frente, interiores cheios com moldura. Imagens do Stardew são SÓ estudo: não copiar/guardar.
- **Demo jogável da lojinha (08/12 noite):** `jogos/album-de-figurinhas/demo-lojinha/` (index.html + img/), publicada
  em https://claude.ai/artifact/3YeAyFHNbCSirMNEe3skL4 (slug 149d3dff-ae73-4bd0-bac8-b4d7add3672d, versão 1796770707-fc79;
  republicar com publish_files + base_version). Rua com fachada "Mercadinho da Esquina" (nome provisório), entrar,
  vassoura/varrer, caixa/repor, clientes sujam e esvaziam, relógio 7h–22h, loja fecha 20h. Imagens geradas por
  `arte/ferramentas/exportar_demo.py`. Separada do jogo principal; esperando o criador testar.
- **ETAPA 1 FEITA (09/12/2026), versão publicada 1796823740-7a78** no link do jogo principal (agora multi-arquivo:
  `index.html` + `img/`; republicar com publish_files listando todos). Detalhes e números em `PLANO.md`
  ("Etapa 1 feita"). **Próximo:** o criador testa e manda a lista de incômodos; depois Etapa 2 (colecionáveis).
  A pasta `demo-lojinha/` ficou só como referência (não é mais atualizada).
- (antigo) **PRÓXIMA SESSÃO (09/12): começar a ETAPA 1 do PLANO.** O criador testou a demo e achou 3 problemas (corrigir junto):
  1) menino anda por cima da prateleira baixa (em `OBS`, `[120,84,150,96]` começa baixo demais; o móvel desenhado
  começa ~y 70; revisar todos os bloqueios); 2) demo sem botão "Tela cheia" (o jogo principal tem);
  3) não vira a tela no app do Claude: usar tela cheia + `screen.orientation.lock('landscape')`, testar no Android.
  Etapa 1 = lojinha da família DENTRO do jogo principal (recomendado; confirmar com o criador) com clientes que pegam
  produto e pagam no balcão, repor/varrer/atender; **regra da fonte** (nada aparece sem origem: cliente só compra se tem
  produto, prateleira só enche se repõe, estoque custa dinheiro da loja); dinheiro vem do trabalho e de 2–3 serviços
  no bairro (ex.: entregas); mesada só se ajudou no dia; repetida vale pouco; álbum vira compra com dinheiro ganho.
  Feedback do criador vem em **lista de incômodos** (corrigir tudo num pedido só). Lições do canal Giroka (Claude +
  ChatGPT, HTML único): um sistema por vez, mostrar cedo; manter fundo magenta (melhor que "transparente" do GPT);
  não usar os temas de coleção do BAFO dele (Arraiá, Lendas etc.); não trocar de conta para burlar limite.
- **Antes:** o criador testa e manda ajustes. Ideias futuras: Patinete, Videogame, bafo, salgadinho com cartinhas,
  ovo surpresa com bonequinhos, álbum 2, festa junina, sons reais. Phaser só se o jogo crescer para vários mapas.

## Como o criador trabalha (SEMPRE lembrar)
- **Trabalha pelo celular.** NÃO consegue confirmar formulários nem aprovações pelo celular
  (pedido de chave/credencial, mudança de ambiente, cartões de permissão). Não dependa disso:
  ofereça caminhos que não exijam confirmação, ou passos pelo navegador do computador.
- Sempre explicar antes de executar ("Me fale antes de executar sempre").

## O canal
- **Nome:** Ecos do Além
- **Plataformas:** YouTube e TikTok (canal ainda em criação)
- **Conteúdo:** histórias de terror

## A série (ideia central)
- **Antologia de terror baseada em folclores e mitologias do mundo inteiro**, não só do Brasil.
- **Cada episódio é independente**, como um "filme": história completa, com começo, meio e fim, emocionante de assistir.
- **Respeito à cultura de origem:** transformar em terror sem distorcer nem desrespeitar a história e a cultura de cada povo.
- **Visual:** pixel art 2D misturada com 3D (sprites em pixel art dentro de cenários 3D com profundidade, luz, neblina e sombras).

## Direção de arte (prioridade máxima)
- **Cada episódio precisa ser uma obra de arte**, incrível de assistir. Qualidade acima de quantidade.
- **Cores e ambiente fiéis ao lugar de origem da lenda:** cada episódio tem a paleta, a paisagem, a arquitetura e as roupas da sua cultura.
- **Cenários com vida:** elementos em movimento (vento, folhas, água, fumaça, insetos, partículas, chuva/neve).
- **Iluminação dramática**, inspirada em Enigma do Medo (Dumativa / Ordem Paranormal): escuro com luzes localizadas e muito contraste.
- **Animação dos personagens fluida e bonita**, inspirada no jeito de andar de Enigma do Medo (muitos quadros, movimento suave).
- **Câmera: visão 3/4 de cima** (three-quarter top-down), como em Enigma do Medo / Omori — NÃO isométrica de verdade (45°, chão em losango). Vê-se o chão e o rosto do personagem; paredes retas; personagem anda em 4-8 direções virado para a câmera.
- **Técnica:** cenário em 3D com a câmera nesse ângulo + personagens como sprites 2D em pixel art virados para a câmera (abordagem tipo Octopath Traveler). Assim a luz incide nas paredes de verdade, a neblina ganha profundidade e a câmera pode se mover suavemente.
- **Linguagem mista:** câmera estilo jogo (seguindo o personagem explorando, criando tensão) + cortes estilo filme (closes, ângulos, aproximações) nos momentos de impacto.
- Enigma do Medo é **só referência de qualidade e estilo**: nada de copiar personagens, símbolos, cenários ou sprites. O canal precisa ter identidade própria.

## Formato (DECIDIDO em 07/12/2026)
- **Cada episódio é um curta vertical completo** (9:16, 1080×1920, 60–90 s) para TikTok/Shorts/Reels,
  com começo, meio e fim. Uma lenda (ou uma história) por episódio.
- **Técnica: "quadros vivos".** ~12–16 imagens prontas em pixel art pintada (HD-2D), geradas
  pelo criador com pedidos que o Claude escreve; o movimento (câmera, luz, neblina, partículas,
  cortes), o texto e o som são aplicados na montagem. Sem animação de andar como regra:
  ela era trabalhosa demais. Modelo: `episodios/01-corpo-seco-quadros.md`.
- Divisão: Claude pesquisa, escreve roteiro e pedidos de imagem e monta; o criador gera e aprova.
- Som: só gravações reais (CC0/PD). Brilho médio do quadro entre 25 e 45/255.

### Formato antigo (referência)
- YouTube: episódios de 8 a 15 min, um por lenda (proposta).
- **Curtos (TikTok / Shorts / Reels): VERTICAL 9:16, 1080×1920**, 60 a 90 s com o momento mais
  forte, chamando para o episódio completo. Decidido pelo criador.
- Primeiro curta: `episodios/01-corpo-seco-curta.md` (a vigília, 76 s).

## Ideia técnica
- Montar as cenas com ferramentas de desenvolvimento de jogos (ex.: um "palco" 3D no navegador com sprites em pixel art, câmera, luz e neblina) e gravar as cenas para editar os episódios.
- Skills de gamedev **instaladas** em `.claude/skills/` (80 skills de `gamedev-skills/awesome-gamedev-agent-skills`, commit 523eb36, Apache-2.0; licença em `.claude/skills/_licencas/`). Conteúdo revisado em 07/12/2026: sem chamadas de rede nem instruções suspeitas. Cobrem three.js, Phaser, PixiJS, Godot, Unity, Unreal, Bevy, Defold, LÖVE, pygame, Ebitengine e Roblox, além de disciplinas (câmera, shaders, áudio, assets, diálogo), gêneros e publicação (itch.io, Steam).
- Para começar qualquer projeto de jogo, use a skill `router`: ela escolhe as skills certas para o motor e a tarefa.
- **Para o Ecos do Além, só ~10 das 78 servem** (o resto é de motores/gêneros que não usamos):
  `threejs-materials-lighting` (a mais importante — luz, sombra, tone mapping),
  `create-game-assets` (pipeline de arte e licenças — ataca o gargalo de arte),
  `threejs-scene-setup`, `shader-programming` (neblina, pixelização, glitch),
  `camera-systems`, `game-feel`, `dialogue-systems`, `visual-novel`,
  `audio-design`, `level-design`.
- Ressalva: as skills ensinam a fazer **jogos**; aqui usamos tecnologia de jogo para fazer
  **vídeo**. Decisões de narrativa, ritmo e direção continuam sendo do projeto.
- O repositório não é só para o canal: o criador quer usar as skills em outros projetos de jogos também.

## Narrativa
- **Sem narração em voz.** A história é contada pela imagem: só assistida.
- Texto aparece de forma criativa (balões de fala, letreiros, texto no cenário) — forma ainda a definir.
- Trilha e som ambiente continuam existindo; o silêncio é recurso de tensão.
- Vantagem: episódios alcançam qualquer país só trocando o texto.

## Em aberto
- O criador já trabalha com pixel art ou animação?
- ~~Qual lenda vai ser o episódio piloto?~~ Corpo-Seco (Brasil).

## Personagens (como são feitos)
- Arte gerada pelo criador no **Gemini**, **uma folha por personagem** (todas as ações juntas,
  fundo magenta `#FF00FF`). Pedidos prontos em `personagens/PEDIDOS-PARA-IA.md`.
- Folhas originais guardadas em `personagens/originais/`.
- `ferramentas/recortar_folha.py` recorta a folha em quadros (mesma escala, pés alinhados);
  `ferramentas/respiracao.py` gera a respiração baixando o tronco 1–2 px.
- Escala: coveiro ≈ 49 px de altura. Ajuste o fator de escala de cada folha para manter isso.
