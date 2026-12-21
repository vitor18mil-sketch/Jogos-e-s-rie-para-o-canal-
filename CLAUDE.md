# Ecos do Além — contexto do projeto

Leia isto no início de toda sessão. Responda sempre em português (Brasil).

## ESTADO ATUAL / PRÓXIMO PASSO (atualize ao avançar)
- Chave do Gemini (`GEMINI_API_KEY`, 53 caracteres) **funciona** (testada em 07/12/2026: `--listar` mostra
  os modelos de imagem). MAS gerar imagem deu **HTTP 429 com limite 0 no Free Tier**: a conta gratuita
  da API não gera imagens. Precisa **ativar o faturamento (billing)** no projeto da chave, no
  navegador do computador: aistudio.google.com → Get API key → projeto → "Set up billing".
  Alternativa sem custo: gerar as imagens no app do Gemini e enviar para `episodios/01-corpo-seco-imagens/`.
- Próximo: `python3 ferramentas/gerar_imagens.py --listar` (confere chave e modelos), depois
  `python3 ferramentas/gerar_imagens.py episodios/01-corpo-seco-pedidos.json episodios/01-corpo-seco-imagens --versoes 3`.
  Testar primeiro com `--so 12 --versoes 1`. O script ainda não foi testado com a API real.
- Escolher a melhor versão de cada quadro (brilho 25–45, sem texto, personagem consistente) e montar o
  curta em quadros vivos (movimento procedural: respiração, lampião, neblina, câmera) seguindo
  `episodios/01-corpo-seco-quadros.md`. Base de efeitos: `teste/curta2d.py`.

## Formato 2: "Como sobreviver a [criatura]" (proposto em 07/12/2026, piloto em teste)
- Formato separado e mais barato para o TikTok: ~61–75 s, gancho com uma regra nos 2 primeiros
  segundos, a criatura em uma frase, 3 regras (uma por cena), o susto final, "Você sobreviveria? Comenta."
- **Tem narração** (exceção à regra "sem narração"): o criador gera a voz no CapCut Pro, sempre a mesma voz.
- Regras tiradas da lenda; o que for adaptação nossa é dito na legenda. Nunca apresentar como "história real".
- Piloto: `episodios/sobreviver-01-corpo-seco.md`. Ep. 1 Corpo-Seco aprovado (v2, 08/12/2026, `producao/sobreviver-01-corpo-seco/`).
- Ep. 2 Curupira (09/12/2026, `producao/sobreviver-02-curupira/`): mata atlântica à noite, paleta verde-esmeralda/petróleo,
  luar menta, cabelo de fogo, pés virados para trás. Sons em `sons/07_curupira_freesound_CC0/`.
- **Cada episódio tem cenário, paleta e características próprias** (pedido do criador); só cartões/letreiros seguem o padrão da série.
- Render: `sh producao/render.sh <pasta> stills <t…>` / `video <ini> <dur> <saída>`; som: `sh producao/<pasta>/som.sh` (−14 LUFS).
- **Vinheta da roleta** (a partir do ep. 3): `producao/comum/roleta.js` (bússola no mapa → caça-níquel de criaturas), demo em `producao/vinheta-roleta/`.
  Ordem: gancho (~3 s) → roleta casada com a fala ("A roleta caiu no… [país]. E a lenda de hoje é… [criatura]") → história.
- Ep. 3 La Llorona (13/12/2026, `producao/sobreviver-03-llorona/`, v2 APROVADA, capa feita): canal/lago à noite com ahuehuetes, azul-obsidiana e prata;
  rosto nunca aparece, nenhuma criança, nenhum afogamento. Som: `python3 producao/sobreviver-03-llorona/som.py`; sons em `sons/08_llorona_freesound_CC0/`.
- **Estilo "história animada" (DECIDIDO em 14/12/2026 para o próximo vídeo):** personagens humanos detalhados em desenho
  vetorial (referência: vídeo de relato animado enviado pelo criador; só referência, nada de copiar), animação de recorte:
  boca pela voz, piscadas, expressões, respiração; planos de câmera lentos; susto curto com tremor; legenda palavra a palavra
  (palavra falada em amarelo). Teste: `producao/teste-boneco/`. Arte dos personagens e cenários gerada pelo criador no Gemini
  (imagem base + edições "mude só a boca/olhos"); o Claude escreve os pedidos e anima. A criatura segue sem mostrar o rosto quando a lenda pede.
- Próximos monstros: Cuca, Boitatá, Saci, Mula-sem-cabeça.

## Formato 3: terror narrado de regras com monstros da internet (DECIDIDO em 16/12/2026)
- **Sem roleta.** Histórias narradas ("Se você ouvir…", "Se estiver sozinho em casa…"), com monstros que atraem o público jovem.
- Pode: Backrooms (conceito coletivo; nada da série do Kane Pixels), **entidades da wiki dos Backrooms** (CC BY-SA 3.0:
  crédito com autor+link, vídeo vira derivado CC BY-SA, desenhos nossos — nunca as imagens da wiki), SCP (com crédito CC BY-SA)
  e **criaturas originais do canal**. NÃO pode: Siren Head (propriedade do Trevor Henderson) e Momo (escultura de
  Keisuke Aiso + boato de automutilação).
- Visual: **fita VHS achada** (corredor 3D, câmera na mão, REC, chiado) + **closes animados dos personagens** (selfie).
  **Personagens e criaturas desenhados pelo Claude** (vetor/recorte, detalhados): o criador NÃO quer gerar no Gemini.
- Teste do cenário: `producao/teste-backrooms/`. Fita 01: `episodios/backrooms-01-fita.md` (v2: Theo, Lucas, Smilers, Skin-Stealer; falta pegar autores na wiki p/ crédito).
- Próximas fitas: Partygoers, Hounds. Originais do canal guardados: o Comprido e o Imitador.
- Fita 01 APROVADA (v2, 17/12/2026): `producao/backrooms-01-fita/`, capa, legendas; perfil e banner em `producao/perfil/`.
- **Vídeo longo (YouTube 16:9, ~10 min) DECIDIDO em 17/12/2026:** "As Fitas do Theo", continuação da Fita 01 em 5 fitas/capítulos
  (Level 0, Level 1 estacionamento, Level 2 canos, a festa, a saída). Roteiro: `episodios/backrooms-longo-01-fita-completa.md`.
  Narração em um áudio por capítulo; montar um capítulo por sessão; cada capítulo vira um Short.
- Estudo de mercado (07/12/2026): TikTok <1 min não paga; o dinheiro está no YouTube longo.

## Formato 4: "Roleta de TVs" — formato principal (DECIDIDO em 18/12/2026). **Cadência: 5 vídeos POR SEMANA** (decidido pelo criador em 21/12/2026, para economizar tokens; antes era 2/dia)
- Referência: canal alem.animacoes (só referência; NADA copiado: nem desenho, nem "Roleta do Pesadelo", nem vitrines/cartas VS).
- **Meio-dia — "Sobrevivência":** roleta de TVs sorteia UM monstro; história em 2ª pessoa ("você"), frases curtas
  (1–3 s), regras/pistas espalhadas no cenário (riscos, bilhetes, placas); cenário escolhido para combinar com o monstro.
- **Noite — "Vilão x Salvador":** duas paredes de TVs (vilão vermelho, salvador azul); monstros de TODOS os universos
  misturados (folclore, mitologia, SCP, Backrooms, originais). Salvador vence com esperteza/fraqueza do vilão, poucos golpes fortes.
- **Roleta = parede de TVs antigas com chiado** (monstros passam de tela em tela até uma travar). Sem bússola/mapa.
  Bordão fixo durante o giro (meio-dia, escolhido pelo criador: "Hoje o pesadelo… sintonizou em você."; noite: "Duas TVs. Um monstro te caça…
  o outro te salva."); quando trava, a voz diz o nome e ele aparece na própria TV em teletexto verde. A roleta se ajusta ao áudio.
- **Protagonista alternado:** um episódio com a menina, o seguinte com o menino (os mesmos dois sempre). Narração em "você".
- Estilo: 2D vetorial chapado, contorno preto grosso, animação de recorte (piscar, boca, expressões fortes), corte a cada ~3 s,
  legenda 2–4 palavras com a palavra forte colorida. Toques nossos: trechos de "gravação" (VHS/CCTV), caixas de regra do canal, pergunta no fim.
- Kit reaproveitável (para dar conta de 2/dia): protagonistas animados, coleção de monstros (começar com ~8), roleta-modelo, cenários.
- Licença: episódio com SCP/Backrooms leva crédito CC BY-SA e vira CC BY-SA. Proibidos: Siren Head, Momo, Slender Man.
- Kit pronto (18/12/2026): protagonistas `producao/kit/protagonistas.js` (aprovados), 8 monstros `producao/kit/monstros.js`
  (Curupira, Cuca, Kuchisake-onna, Banshee, Minotauro, SCP-173, Smiler, O Comprido), roleta `producao/comum/roleta_tvs.js`
  (demo `producao/vinheta-tvs/`, som `som.py`, sons `sons/11_roleta_tvs_freesound_CC0/`).
- Meio-dia 01: Kuchisake-onna com a Lia, roteiro `episodios/tvs-01-kuchisake.md` v2. **v1 montada (19/12/2026)** em `producao/tvs-01-kuchisake/`
  (voz `voz.py` → `gera_dados.py` → `index.html`; som `python3 producao/tvs-01-kuchisake/som.py`; render `sh producao/render.sh tvs-01-kuchisake video 0 135 <saída>`). v1 reprovada (feia, suja, pernas flutuando).
  **v2 montada (19/12/2026) no estilo "palco de frente"** (`palco.js`): cenários de frente com contorno grosso, texturas e muitos objetos,
  luz por `noite()` (escuro com buracos de luz), sem grão/vinheta fora do CCTV, closes = zoom da câmera na mesma cena, desfoque via `borrado()`
  (reduz e amplia; `filter='blur'` trava o render). v2 quase aprovada; **v3 (19/12/2026)** com revisão de 3 agentes (qualidade, áudio, retenção): `producao/tvs01_kuchisake_v3.mp4`.
  Pendente: decidir os cortes de retenção (~21 s, sem regravar). Equipe de agentes é o modo de trabalho pedido pelo criador.
- **Teste 3D "estilo PS2" (21/12/2026):** `producao/teste-ps2/` (three.js próprio, personagens por código, render interno 720x1280, gravado pelo `render_pw` em ~4–5 s por segundo de vídeo); vídeo `producao/teste_ps2_curupira.mp4` (12 s, Davi + Curupira, sem som). Skills claude-animation-skills/explainer-video estudadas e testadas fora do repo (`/home/user/teste-animacao`): só vitrine, HyperFrames lento e com telemetria; não adotar. Aguardando o criador decidir entre kit 3D e o 2D atual.
- **Análise do canal de referência (20/12/2026):** `episodios/referencias/licoes-alem-animacoes.md` (inglês rende ~8–10x; hits de 2–4 min; monstro com regra sonora vence; solo > versus por enquanto).
- **Skill do formato (enviada pelo criador, 20/12/2026):** `.claude/skills/confronto-criaturas-retencao/` (molde, som, cama musical em loop, checklist de retenção) — com a seção "Ajustes do Ecos do Além" que prevalece. O mp3 citado nela não veio; a cama do canal foi gerada na ElevenLabs (versão C terror escolhida, ~620 créditos).
- **Regras de roteiro (da análise `episodios/referencias/analise-roleta-rokurokubi.md`):** na roleta só o bordão + o nome, nada
  sobre o monstro antes; começar no meio da cena; regra incompleta como motor; 3 ciclos com falsa segurança; erros pequenos e humanos;
  final sem resolver + pergunta de duas opções; ~1min50–2min; voz grave controlada, ~120 palavras/min.

## Como o criador trabalha (SEMPRE lembrar)
- **Trabalha pelo celular.** NÃO consegue confirmar formulários nem aprovações pelo celular
  (pedido de chave/credencial, mudança de ambiente, cartões de permissão). Não dependa disso:
  ofereça caminhos que não exijam confirmação, ou passos pelo navegador do computador.
- Sempre explicar antes de executar ("Me fale antes de executar sempre").
- **SEMPRE usar a equipe de agentes** (definida pelo criador em 19/12/2026). Nada vai para o criador sem o APROVADO
  dos revisores. Cada agente recebe o contexto do episódio e responde em português.
  **ECONOMIA DE TOKENS (regra do criador, 19/12/2026 — os agentes estouraram o limite de 5 h):**
  (1) equipe COMPLETA só na versão final de cada entrega; (2) nas correções, só os revisores da área mexida
  (mexeu no som → só o diretor de áudio; mexeu na legenda → roteirista + frame a frame etc.); (3) imagens em
  folhas de contato pequenas e só dos trechos que mudaram; (4) modelo mais leve (sonnet/haiku) nas conferências
  simples ("a correção X ficou certa?"), o modelo forte na análise completa; (5) respostas curtas: APROVADO ou a correção;
  (6) se o limite estourar, continuar os agentes salvos (SendMessage) depois que ele voltar, sem começar do zero.
  **Revisores (antes de toda entrega: vídeo, teste, som, capa):**
  1. **Inspetor de qualidade** — qualidade visual geral, acabamento, erros, consistência com o kit e a direção de arte.
  2. **Diretor de áudio** — voz × fundo, LUFS, pico, sincronia, pronúncia; reprova voz inaudível.
  3. **Roteirista** — texto, interpretação da narração, regras de roteiro do formato, respeito à lenda.
  4. **Analista frame a frame** — extrai e examina o vídeo quadro a quadro (pernas flutuando, cortes, legenda fora
     do lugar, brilho, quadros pretos/travados) e entrega a lista de problemas com o tempo exato.
  5. **Analista de retenção de público** — estuda retenção (gancho, ritmo, cortes, falsa segurança, final/pergunta)
     e sugere cortes e mudanças com o tempo exato.
  **Construtores:**
  6. **Front** — o que aparece na tela: cenários, personagens, monstros, animação, legendas (`palco.js`, `index.html`, kit).
  7. **Back** — bastidores: scripts, geração de voz (ElevenLabs) e som, dados e tempos (`voz.py`, `som.py`, `gera_dados.py`).
  8. **End** — finalização: render final, capa, exportação nos formatos das plataformas, checagem antes de postar.
  **Pesquisa:**
  9. **Pesquisador de design** — estuda os melhores designers e referências para cenário, personagem, cor, monstros,
     nomes e tudo mais; traz referências e propostas (só referência: nada copiado).
  (Interpretação de front/back/end anotada pelo Claude; o criador pode corrigir.)
- Narração por voz sintética: **Kokoro** (kokoro-onnx, Apache-2.0, vozes pm_alex/pm_santa/pf_dora) instala no ambiente sem
  liberação; torch (download.pytorch.org) é bloqueado. Criador NÃO gostou do Kokoro (19/12/2026) → **narração pela ElevenLabs** (conta no plano Creator, chave de API criada).
  A chave está na variável de ambiente `ELEVENLABS_API_KEY` (51 caracteres, `sk_…`), enviada no header `xi-api-key`;
  **testada em 19/12/2026: FUNCIONA** (plano Creator ativo, 121.349 caracteres/mês, nada usado ainda). `api.elevenlabs.io`
  já está liberado na rede do ambiente. Nunca pedir a chave no chat.
  Usar o modelo v3 com marcações de emoção **em inglês** ([whispers], [nervous], [excited], [mischievously], [sighs], [exhales], [gulps], [curious];
  marcações em português NÃO funcionam), stability 0.0, seed fixa; guia: `episodios/referencias/analise-narracao-expressiva.md`.
  Estilo escolhido pelo criador: narrador EXPRESSIVO ("meio maluco" na abertura, sussurro no perigo, medo + diversão), voz **Victor Power**
  (`YNOujSUmHtgN6anjqXPf`); ELA = **Keren** (`33B4UnXyTNbgLmdEDh5P`).
  **Meio-dia 01: narração GERADA (19/12/2026)** de primeira, `producao/tvs-01-kuchisake/narracao_11labs/` (texto em `narracao_blocos.json`,
  tempos em `palavras.json`, prévia aprovada pelo diretor de áudio `previa_narracao_completa.mp3`, 2 min 30 s). Conta: 1.182 caracteres usados.
  **Vídeo com a narração: v6 (19/12/2026) APROVADA pelos 5 revisores**, 126 s, `producao/tvs01_kuchisake_v6.mp4` (+ `_leve.mp4` p/ celular).
  Narração acelerada 1,10× com sussurros "no ouvido" (estéreo; `monta_narracao.py`). Pipeline: `python3 -I producao/tvs-01-kuchisake/tempos_novos.py`
  (transcreve, gera tempo.js/tempo_falas.json/dados.js; cenas ficam no tempo antigo via `antigo()`) → `python3 producao/tvs-01-kuchisake/som.py`
  → `node producao/render_pw.mjs producao/tvs-01-kuchisake video <mudo.mp4> 0 "" 4` → ffmpeg junta com mix.wav (sem `-shortest`).
  v6 aprovada pelo criador (20/12/2026). Capa `producao/capa_tvs01_kuchisake.jpg` (`capa.py`, quadro limpo via `QS="&limpo=1"` no render_pw) e textos do post em `producao/tvs-01-kuchisake/post.md`. Próximo: postar.
- **21/12/2026 — AGORA: Meio-dia 02 El Silbón com o Davi** (terror + sátira + comédia, estilo do kit atual): roteiro v2 APROVADO pelo roteirista e pelo criador,
  `episodios/tvs-02-silbon.md`. Velho = voz **Solomon** (`ZqUOogETML4VGeWGLFLf`, biblioteca ElevenLabs, velho latino rouco, lê português com sotaque espanhol): escolhido pelo criador, que **quer o Solomon em mais vídeos** (personagem recorrente). Narração GERADA de primeira (21/12/2026, ~1.870 caracteres): blocos em `producao/tvs-02-silbon/narracao_11labs/` (`gera_voz.py`), montagem `monta_previa.py` (corta pela transcrição, pausas máx. 0,5 s, atempo 1,10) → `narracao_final.wav` 130 s + `palavras_final.json`; APROVADA pelo diretor de áudio. Personagens (`kit/llanos.js`) e cenários (`tvs-02-silbon/cenas.js`) aprovados; vídeo v4 aprovado; criador pediu assobio de verdade e cenário melhor → **v5 (20/12/2026)** `producao/tvs02_silbon_v5.mp4` (+ `_leve`): assobio humano real afinado (`assobio.py`, Freesound 369296, fora do abaixamento da voz) e cenários do pesquisador de design (lua grande, nuvens, garças, névoa, gado, caveira, sombras dos músicos, janela com cortina); aprovada pelo diretor de áudio e pelo inspetor; trilha trocada (21/12) pela **cama musical do canal** `sons/13_cama_musical_elevenlabs/cama_loop_C.wav` (versão C terror, escolhida pelo criador; ElevenLabs Music; loop sem emenda via `loop_cama.py`). Pipeline: `sh producao/tvs-02-silbon/prepara.sh` → `python3 producao/tvs-02-silbon/gera_dados.py` → `node producao/render_pw.mjs tvs-02-silbon video <mudo.mp4> 0 "" 4` → `python3 producao/tvs-02-silbon/som.py` → ffmpeg junta. Sons CC0 em `sons/12_silbon_freesound_CC0/` (o Freesound às vezes dá 403 por excesso de pedidos: esperar e tentar de novo). **v5 APROVADA pelo criador (21/12/2026).** Capa `producao/capa_tvs02_silbon.jpg` (`capa.py`, quadro limpo 77,9 s) e textos do post `producao/tvs-02-silbon/post.md` (aprovados pelo roteirista e inspetor). Próximo: postar. O Natal e o estilo A/B abaixo ficam guardados.
- **20/12/2026 — PARADO AQUI (retomar amanhã):** próximo vídeo = **Noite 01, especial de Natal: Krampus (vilão) x Tomte (salvador), com o Davi**,
  roteiro **v4** (21/12/2026, molde Vilão x Salvador: 23h48, sinos × silêncio, tomte arranca 7 sinos contando, sino final; aprovado pelo roteirista) `episodios/tvs-noite-01-natal.md`. (Banshee/Meio-dia 02 guardado em `episodios/tvs-02-estudo.md`.)
  **O criador achou o estilo do kit "fofinho/cartoon demais" e quer MEDO.** Pesquisa do pesquisador de design: `episodios/referencias/estilo-terror.md`.
  Teste do Krampus em 2 estilos (A gravura sombria × B silhueta e luz): `producao/teste-estilo-terror/` (imagem `comparacao_krampus.jpg`);
  o pesquisador recomenda o B. **21/12: o criador recusou A e B** ("o estilo de antes, com as cores, porém com mais detalhes e não tão chapado") → Krampus, Tomte e dona redesenhados no kit com detalhe (`kit/detalhe.js`) + volume (`kit/volume.js`), antes×depois `teste-estilo-terror/natal_detalhado_antes_depois.jpg` APROVADO pelo inspetor e **pelo criador (21/12)**; falta dar o mesmo acabamento a Lia/Davi
  (a primeira versão fofa do Krampus/Tomte/senhora no kit — `monstros.js`, `coadjuvantes.js` — NÃO foi aprovada). Voz da dona = **Hilde** (`VNHNa6nN6yJdVF3YRyuF`, senhora alemã da biblioteca, sotaque; o criador deixou o Claude escolher, 21/12). Texto da narração: `producao/tvs-noite-01-natal/narracao_falas.json` (aprovado pelo roteirista e diretor de áudio) → **narração GERADA de primeira (21/12, ~1.760 caracteres, 13 blocos, ~147 s antes do 1,10×)** em `narracao_11labs/` + `palavras.json`; transcrição conferida (whisper medium). Prévia montada (`monta_previa.py`, 126,7 s, eco na fala 14) e **vídeo v2 (21/12/2026) APROVADO pelos revisores** (equipe completa na v1, conferências leves na v2): `producao/tvsN01_natal_v2.mp4` (+ `_leve`), 128 s. Cenários alpinos em `tvs-noite-01-natal/cenas.js`; som `som.py` (sons CC0 em `sons/14_natal_freesound_CC0/`, cama do canal, silêncio total no plano 16, sino final; `SO_FUNDO=<wav>` gera só o fundo p/ diagnóstico). Pipeline: `prepara.sh` → `gera_dados.py` → `node producao/render_pw.mjs tvs-noite-01-natal video <mudo.mp4> 0 "" 4` → `som.py` → ffmpeg junta. Capa `producao/capa_tvsN01_natal.jpg` (`capa.py`, quadro limpo 47,8 s) e post `tvs-noite-01-natal/post.md` aprovados. Criador achou o começo arrastado → **v3 (21/12/2026)**: bordão regravado gritado (3 tomadas; v4 usa a A1T2, "TVs" mais claro; `monta_gancho.py` corta pausas pelo silêncio real, respiro de 0,45–0,65 s antes de cada nome, Tômte +6 dB, sem aceleração extra), começo ~1,5 s mais curto; `producao/tvsN01_natal_v4.mp4` (+ `_leve`), 126 s, aprovada pelo diretor de áudio e retenção e **pelo criador (21/12/2026)**. Próximo: postar até 24/12. **Lição: bordão da roleta sempre gritado/agressivo (o maroto fica arrastado).**
  **ECONOMIA DE CRÉDITOS (regra do criador, 19/12/2026): a narração tem que sair certa de primeira.**
  (1) voz escolhida pelo criador ANTES (sem novos testes de voz); (2) texto final com marcações e pronúncia revisado
  e APROVADO pelo roteirista e pelo diretor de áudio ANTES de gerar; (3) gerar uma fala por arquivo, para refazer só a
  que errar; (4) conferir cada fala com transcrição automática antes de mostrar; (5) volume, eco e pausas se ajustam
  depois nos scripts, sem gastar crédito. Testes de voz de 19/12 em `producao/tvs-01-kuchisake/testes_voz/` (247 caracteres).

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
- **Skills de YouTube instaladas (21/12/2026, pedido do criador):** 12 skills `yt-*` de `pedrambuilds/youtube-agent-skill` (commit 81ff0e0, MIT; licença em `.claude/skills/_licencas/`). Revisadas: sem rede, só ffmpeg/ffprobe/Chrome local, gravam em `~/.claude/youtube/` (no contêiner na nuvem isso some ao fim da sessão). yt-retention/yt-stats/yt-ideas/yt-plan/yt-reply precisam do Claude in Chrome no computador com o YouTube Studio logado; yt-reply só publica com o 'sim' do criador. Úteis aqui: yt-title, yt-seo, yt-retention, yt-hook. Roteiro e capa seguem o nosso processo.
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
