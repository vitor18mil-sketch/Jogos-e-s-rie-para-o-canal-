# Narração expressiva: análise da referência e guia para a ElevenLabs v3

Diretor de áudio, 19/12/2026. Pedido do criador: narrador "bastante expressivo, meio maluco no começo, entonação,
sussurros nas horas boas; que dê medo e seja divertido ao mesmo tempo".
Referências (outro canal, **só estilo de interpretação**; nada de texto, bordão ou nome copiado):
- **REF-A** `4f103f00-1000153296.mp4` (1:47, "vilão x salvador", tom de ação/comédia)
- **REF-B** `07528c03-1000153297.mp4` (2:06, sobrevivência, tom de terror; é o mesmo vídeo da `analise-roleta-rokurokubi.md`)

## Como foi medido (e o que NÃO dá para garantir)
- Áudio extraído (16 kHz mono). **Voz e fundo NÃO foram separados**: demucs precisa do torch (download bloqueado no
  ambiente). Tudo foi medido no áudio misturado (voz + trilha + efeitos). A trilha fica só ~8–12 dB abaixo da voz
  (medido nos trechos sem palavra), então tom e "sussurro" têm ruído de medição.
- Transcrição: faster-whisper small, pt, tempo por palavra. Frases = segmentos do Whisper.
- Tom (F0): Praat (autocorrelação, 70–450 Hz). Volume: intensidade Praat (nível p90 de cada frase) e LUFS (ffmpeg ebur128).
  Sussurro: fração de quadros sonoros na frase (`vfr`) + HNR (relação harmônico/ruído). `vfr < 0,2` = **candidato** a
  sussurro/voz soprada (no áudio misturado pode ser também efeito por cima).
- Alguns picos de F0 (377 Hz em "…[nome do monstro]", 394 Hz em REF-B 20 s, 266 Hz no final de REF-A) estão em frases
  quase sem voz sonora: **provável nota da trilha/efeito, não a voz**. Não usei esses picos como "faixa da voz".
- Nossos testes (Victor, Adriano, David) têm só 2 frases (~10 s): a comparação é indicativa, não estatística.
- **Medição** = números das tabelas. **Interpretação** = o que está marcado como tal.

## 1. Números da referência (medição)

| Medida | REF-A (ação/comédia) | REF-B (terror) |
|---|---|---|
| Loudness integrado / LRA / pico | −14,5 LUFS / 4,8 LU / +0,1 dBFS | −10,4 LUFS / 2,7 LU / +0,2 dBFS |
| Tom médio (mediana F0) | 102 Hz (grave masculina) | 93 Hz (grave masculina) |
| Faixa de tom total (p5–p95) | 21,7 semitons | 16,2 semitons |
| Variação do tom **entre frases** (desvio / extremos) | 3,7 st / 20 st | 5,4 st / 27 st |
| Faixa de tom **dentro da frase** (mediana) | 9,9 st | 7,3 st |
| Velocidade **dentro da frase** (mediana; p10–p90) | 196 ppm (135–243) | 185 ppm (113–247) |
| Velocidade global com pausas | 139 ppm | 129 ppm |
| Frases lentas (≤130 ppm) / rápidas (≥240 ppm) | 5 / 5 de 43 | 11 / 8 de 56 |
| Pausa entre frases (mediana; p90; máx.) | 0,60 s; 1,00 s; 1,54 s | 0,51 s; 0,98 s; 1,58 s |
| Pausas longas (≥0,9 s) | 8 | 10 |
| Palavras por frase (média) | 5,4 | 4,6 |
| Candidatos a sussurro (vfr<0,2) | 2 de 43 (5%) | 15 de 56 (27%) |
| Volume do sussurro × voz cheia (nível da frase) | −1,8 dB | −0,3 dB |
| Variação de volume entre frases (desvio / extremos) | 0,8 dB / 4,0 dB | 0,9 dB / 6,4 dB |

O que os números dizem (interpretação):
1. **A expressividade NÃO vem do volume.** Entre frases o volume quase não muda (desvio < 1 dB): a mixagem é
   comprimida e o sussurro foi **subido até quase o nível da voz cheia**. O contraste vem de **timbre (sussurro × voz
   cheia), tom e velocidade**.
2. **O narrador fala rápido dentro da frase (~190 ppm) e pausa curto (~0,5 s).** Os "~120 ppm" da análise anterior são a
   média com pausas; a sensação de calma vem das pausas, não de falar devagar. Cada frase é curta (4–5 palavras).
3. **Contraste de velocidade enorme:** 85 ppm nas revelações e nas palavras-chave ↔ 250–290 ppm no contexto e na ação.
4. **Pausas longas (0,9–1,6 s) são raras e sempre no mesmo lugar:** antes da revelação, depois do erro do personagem,
   depois da falsa segurança, e antes da frase final.

## 2. O padrão, momento a momento (medição + interpretação)

### ABERTURA TEATRAL (0–6 s): o "meio maluco"
- REF-B: as duas primeiras frases ficam **+9,7 e +12,6 semitons acima** do tom normal dele (quase uma oitava: voz de
  apresentador/locutor de programa), a última palavra antes do nome é **esticada (0,78 s)** como suspense
  ("é…"), e o nome do monstro sai **sem pausa, na frase mais forte do vídeo (+2,6 dB sobre a mediana), a 85 ppm**,
  sílaba por sílaba. Logo depois a voz **cai para o registro normal** (−0,4 st) e acelera (169 ppm) para começar a história.
- REF-A: a primeira frase tem curva de tom muito larga (variação ≥ 20 st, subida forte no fim, parte pode ser erro de
  oitava por causa da trilha) e o nome do confronto vem lento (124 ppm).
- **Padrão:** abrir **alto no tom (+8 a +12 st), brincalhão, com uma palavra esticada (0,6–0,8 s)**, e soltar o nome
  do monstro **lento, forte e escandido** — depois "aterrissar" de repente na voz normal de contador de histórias.
  O "maluco" é essa **mudança brusca de registro** entre a vinheta e a história.

### CONTEXTO / AÇÃO (a maior parte do vídeo)
- Voz cheia, tom normal (±2 st), **180–290 ppm**, pausa 0,3–0,6 s. Ex. de medição: frases de contexto e fuga em REF-B
  a 246–286 ppm (15 s, 32 s, 39 s, 67 s, 75 s); em REF-A, 244–281 ppm (6–13 s, 17 s).
- Fim de frase **caindo** (mediana do fim da frase −2 a −4 st na maioria das frases afirmativas).

### TENSÃO / SUSSURRO
- REF-B: 27% das frases são candidatas a sussurro, **concentradas** nas cenas de perigo: 20 s (a regra), 41–47 s
  ("fecha os olhos", a porta), 66–68 s, 72 s (passos depois do erro), 92 s (congela), 103–111 s (a revelação). Em REF-A
  (ação) quase não há sussurro (2 frases), só nos momentos de mistério (26 s, 40 s).
- Sussurro em frases **curtíssimas (1–4 palavras)**, mais lento (100–160 ppm), e **no mesmo volume** da voz normal na mixagem.

### SUSTO / REVELAÇÃO
- Sempre **pausa longa antes (1,0–1,6 s)** e a frase da revelação **lenta (85–120 ppm)**: REF-B 28,8 s (gap 1,58 s,
  85 ppm), 98,7 s (gap 1,0 s, 119 ppm, palavra inicial esticada 0,76 s), 111,8 s (vogal esticada 1,3 s).
- Depois do susto, **rajada rápida** de frases curtas (ex. REF-B 102–117 s: 4–5 frases de 1–4 palavras com pausas de 0,3–0,5 s).
- Interpretação: o susto **não é gritado**; é a quebra do ritmo (silêncio → frase lenta) e a troca para sussurro.

### ALÍVIO / PIADA (o "divertido")
- REF-A 17–20 s (o "crime" bobo do personagem): rápido (214–260 ppm), tom normal, entonação de fofoca.
- REF-A 68–71 s: as duas frases cômicas sobem **+7,0 e +7,5 st** acima do tom normal (o pico da voz no vídeo inteiro
  fora da abertura), com a primeira lenta (153 ppm) e a segunda rápida (253 ppm): **voz de ironia/deboche**.
- REF-A 94,5 s: a "piada final" lenta (128 ppm), soprada (vfr 0,23, HNR 1,3), última palavra esticada 0,74 s.
- Interpretação: o humor vem de **subir o tom e mudar a velocidade** numa frase curta de comentário, sem rir de
  verdade e sem quebrar o clima — logo em seguida volta o sussurro/tensão.

### PERGUNTA FINAL / FECHAMENTO
- REF-A: pausa de 1,54 s e frase final a **90 ppm** (a mais lenta do vídeo). REF-B: pausa 0,78 s, 163 ppm, final subindo
  (+6,4 st no fim = pergunta de verdade).

### Números típicos por tipo (resumo)

| Tipo | Velocidade | Tom (vs. normal) | Timbre | Pausa antes | Frequência no vídeo |
|---|---|---|---|---|---|
| ABERTURA TEATRAL | 140–170 ppm, nome a ~85 ppm | **+8 a +12 st** | voz cheia, locutor | 0 (nome colado) | 1–2 frases |
| CONTEXTO / AÇÃO | **190–280 ppm** | ±2 st, fim caindo | voz cheia | 0,3–0,6 s | ~50% |
| TENSÃO / SUSSURRO | 100–160 ppm | ±2 st | **sussurro** (sem cordas) | 0,5–1,0 s | 15–27% |
| SUSTO / REVELAÇÃO | **85–120 ppm**, 1 palavra esticada 0,6–1,3 s | ±0–3 st | sussurro ou meia-voz | **1,0–1,6 s** | 3–4 vezes |
| ALÍVIO / PIADA | rápida 210–260 ou lenta ~130–150 | **+5 a +8 st** | voz cheia, irônica | 0,5–0,9 s | 2–4 vezes |
| PERGUNTA FINAL | **90–160 ppm** | fim subindo | voz cheia, direta | **0,8–1,5 s** | 1 |

## 3. O nosso teste está "contido"? (medição)

| Medida | REF-A / REF-B | **Victor** | Adriano | David |
|---|---|---|---|---|
| Tom médio | 102 / 93 Hz | **93 Hz** | ~75 Hz (soprada, F0 instável) | ~75 Hz |
| Variação de tom **entre frases** | 20 / 27 st | **0,9 st** | ~0 st | — (1 frase só) |
| Faixa dentro da frase | 9,9 / 7,3 st | 8,8–10,8 st | ~8 st na 2ª frase (1ª não confiável) | 6,7 st |
| Velocidade dentro da frase | 196 / 185 ppm | **122–128 ppm** | 112–129 ppm | 98 ppm |
| Contraste de velocidade (p10–p90) | 135–243 / 113–247 | **122–128** | 114–128 | — |
| Pausa entre frases | 0,5–0,6 s | **1,72 s** | 1,20 s | sem pausa |
| Abertura acima do tom normal | +9,7 e +12,6 st (REF-B) | **−0,7 st** | 0 | 0 |
| Loudness / LRA | −14,5 e −10,4 LUFS / 2,7–4,8 LU | −14,7 LUFS / 3,4 LU | −17,1 / 2,3 | −18,8 / 2,6 |

Conclusão: **o Victor tem o mesmo registro grave da referência (93 Hz) e a melhor curva dentro da frase dos três;
o que falta é contraste**: ele fala tudo na mesma velocidade (~125 ppm, ~1,5× mais lento que a referência), no mesmo tom
(variação entre frases 0,9 st × 20–27 st), sem abertura teatral e com pausas 3× mais longas. Isso é **direção**
(texto, marcações, ajustes), não defeito da voz. O volume não é o problema (LRA parecido com a referência).

## 4. O que muda na direção atual (`episodios/tvs-01-kuchisake-narracao.md`)
O texto das 62 falas, a lenda e a estrutura ficam iguais. Muda a interpretação:
1. **Trocar o "Narrador grave, calmo, controlado… ~120 ppm… nunca grita"** por: "contador de histórias com dois modos:
   **locutor brincalhão** na abertura e nos comentários, e **sussurro** no perigo. Dentro da frase ~190 ppm; a calma vem
   das pausas curtas e das revelações lentas".
2. **Falas 1–2 (abertura):** hoje "meia-voz, lento" e "seco". Vira ABERTURA TEATRAL: fala 1 alta no tom, brincalhona,
   "sintonizou" esticado; fala 2 o nome forte, escandido, lento, como anúncio. Depois a fala 3 cai de repente para o tom normal.
3. **Contexto mais rápido** (3, 4, 9, 12, 18, 26, 28–29, 34–35, 39–40): 190–240 ppm, voz cheia. Ajuda também a caber nas janelas.
4. **Três ou quatro momentos "divertidos"** que o roteiro já tem (todos fiéis à lenda): 6 ("…em português" — estranheza
   irônica), 38 ("ela não consegue deixar doce no chão" — "peraí…", tom subindo +5 st), 53–55 ("mais ou o quê?" desespero
   cômico; "mais ou menos" com a voz falhando), 62 (pergunta direta, meio provocadora).
5. **Sussurro só nas cenas de perigo** (o número atual, ~20 falas ≈ 32%, está perto dos 27% da REF-B; mantém), mas em
   blocos: 10–11, 14–15, 19–24, 30–31, 43–47, 50, 52, 56–57. Tirar o sussurro da fala 1 (vira abertura teatral).
6. **Sustos com pausa de 1,0–1,5 s antes e frase lenta:** 11 ("Uma tesoura"), 31 ("ela"), 44 ("Ela está na sua frente"),
   50 ("a tesoura"). Hoje a direção pede pausas em quase tudo; a pausa longa precisa ser **rara** para funcionar.
7. **Alívio com [sighs]/[exhales]:** 25, 33, 60 (início).
8. **Explosão única:** 58 ("…e CORRE") e 59 (três batidas). Continua sendo o único ponto alto.
9. **Pausas padrão 0,3–0,6 s** (hoje a direção marca "…" em muitas falas). As pausas longas são feitas depois no
   `voz.py` (sem gastar crédito), não no texto.

## 5. Tabela de marcações para o eleven_v3

Regra: **marcação em inglês, texto em português.** (Nossos testes com marcações em português — [sussurra], [calmo] — não
funcionaram.) Marcações que eu acredito estarem na documentação da v3: `[whispers]`, `[excited]`, `[curious]`,
`[mischievously]`, `[sarcastic]`, `[sighs]`, `[exhales]`, `[laughs]`, `[laughs harder]`, `[starts laughing]`, `[crying]`,
`[gulps]`, `[swallows]`, além de emoções como `[surprised]`, `[thoughtful]`, `[annoyed]`, `[appalled]`.
**Suposição (não confirmadas por mim):** `[nervous]`, `[scared]`, `[gasps]`, `[shouts]`, `[laughs softly]`/`[chuckles]`,
`[dramatic pause]`, `[pause]`. Para pausa, prefira pontuação (`…`, `—`), que a v3 respeita.
Pontuação: `…` = pausa com peso; `—` = corte brusco; `!` = energia; **MAIÚSCULAS** = ênfase na palavra (usar 1 por frase, no máximo).

| Tipo de momento | Marcação v3 (inglês) | Pontuação | Ajuste na mixagem (`voz.py`, sem crédito) |
|---|---|---|---|
| ABERTURA TEATRAL | `[excited]` ou `[mischievously]` no começo; nome com `!` | palavra esticada com `…`; nome em MAIÚSCULAS | nome +2 a +3 dB; sem pausa entre bordão e nome |
| CONTEXTO / AÇÃO | nenhuma (ou `[curious]` em estranheza) | frase curta, ponto final | se sair lento: tempo +5 a +15% (rubberband); pausas 0,3–0,6 s |
| TENSÃO / SUSSURRO | `[whispers]` no início **de cada** frase sussurrada | `…` no fim | subir o sussurro até −1 a −3 dB da voz cheia (a referência deixa quase igual) |
| SUSTO / REVELAÇÃO | `[whispers]` (+ `[gulps]` antes, opcional) | `…` antes da palavra-chave | pausa de 1,0–1,5 s antes (no script); trilha some/duck forte |
| ALÍVIO | `[sighs]` ou `[exhales]` | `…` | pausa 0,5 s depois |
| PIADA / COMENTÁRIO | `[mischievously]`, `[sarcastic]` ou `[curious]` | `?` ou `…` | nada; deixar a subida de tom |
| MEDO CÔMICO (voz falhando) | `[nervous]` (suposição) ou `[gulps]` | `—` cortando a palavra | — |
| EXPLOSÃO (corre) | `[excited]`; `[shouts]` é suposição | `!` e MAIÚSCULAS em uma palavra | limitar o pico (−1 dBTP); sem subir o volume geral |
| PERGUNTA FINAL | nenhuma ou `[curious]` | `?`, `…` no meio | pausa 0,8–1,5 s antes; trilha baixa |

## 6. Configuração da voz
- **Voz: manter o Victor Power** (`YNOujSUmHtgN6anjqXPf`). Mesmo registro da referência (93 Hz), a curva de tom mais viva
  dos três, voz cheia (−14,7 LUFS). Adriano soa soprado/arrastado e mais baixo (−17 LUFS); David saiu numa frase só,
  monótona e lenta (98 ppm). Will não foi testado: **só testar se o Victor falhar no teste abaixo** (regra do criador:
  voz escolhida antes, sem novos testes à toa).
- **Stability: Creative** para o teste (é a que mais obedece às marcações e mais varia; risco: inventar/engolir palavra —
  a transcrição automática pega). Se sair instável, refazer **o mesmo texto** em **Natural**. **Robust não**: ela ignora
  boa parte das marcações e deixa a voz contida como no teste atual.
- **Style / velocidade:** na v3 eu **suponho** que `style` e `speed` não têm efeito (são da v2/multilingual). Velocidade
  se ajusta depois com rubberband (já usado no `voz.py`). Speaker boost: ligado.
- **Tamanho do pedido (importante, a confirmar):** a documentação da v3 recomenda pedidos com **mais de ~250 caracteres**;
  frases soltas muito curtas tendem a sair inconsistentes. Isso conflita com a regra "uma fala por arquivo". Sugestão:
  gerar **por bloco de cena (3–6 falas, ~150–300 caracteres)**, cortar por fala com a transcrição (faster-whisper) e
  refazer só o bloco que errar. Decisão do criador/coordenador.

## 7. Mini-plano de teste BARATO (não executado; ninguém chamou a API)
**Um único pedido de 206 caracteres**, Victor, eleven_v3, Creative, com os 3 momentos a provar:

```
[excited] Hoje o pesadelo… [mischievously] sintonizou… em VOCÊ! Kutchissakê-ônna! [whispers] Não se mexe… Não respira… Passos. [nervous] Seu celular vibra… alto demais. … [whispers] Ela está… na sua frente.
```

- Prova 1 — **abertura teatral**: "Hoje o pesadelo… sintonizou… em VOCÊ! Kutchissakê-ônna!" (bordão do canal e nome).
- Prova 2 — **sussurro**: "Não se mexe… Não respira… Passos." (falas 19–21).
- Prova 3 — **susto**: "Seu celular vibra… alto demais. … Ela está… na sua frente." (falas 42–44).
- Também testa: pronúncia do nome com grafia fonética e se `[nervous]` (suposição) faz efeito.

Critérios de aprovação (medidos aqui, sem gastar crédito):
1. Transcrição confere palavra por palavra (nome aceitável como "Kutchisake/Kuchisake ona").
2. Abertura: tom das primeiras frases **≥ +5 st** acima do tom das frases seguintes; nome nitidamente mais forte.
3. Sussurro: `vfr < 0,2` e HNR < 3 dB nas frases com `[whispers]` (voz sem cordas vocais de verdade).
4. Contraste: velocidade da frase mais rápida ≥ 1,6× a da mais lenta.
5. Nenhuma marcação lida em voz alta ("whispers", "excited").

Se falhar: refazer o **mesmo texto** em **Natural** (+206 caracteres). Se o sussurro continuar falhando nas duas, o plano B
é gerar o trecho sem `[whispers]` e aplicar o sussurro sintético que o `voz.py` já tem (função `sussurro`). Teto do
teste: **~412 caracteres** (0,34% do mês do plano Creator).
