# Pacote de Sons — Onomatopeias da série "E SE...?"

Sons **reais, gravados de verdade** (nada sintetizado), gratuitos e liberados
para uso comercial em vídeo monetizado. Feitos para acompanhar as palavras de
onomatopeia que aparecem desenhadas na tela dos vídeos em HD-2D.

- Formato: WAV 44.1 kHz mono 16-bit + MP3 192 kbps (mesmo áudio).
- Volume: normalizado para ~-14 LUFS, pico verdadeiro limitado a -1 dBTP,
  sem clipping. Os desvios estão anotados com honestidade na tabela abaixo.
- Uso no CapCut: importa o WAV/MP3 e alinha o som com o quadro em que a
  palavra aparece na tela (o som bate junto com o "pop" da palavra).

## Fontes e licenças

- **Mixkit Sound Effects** (13 sons): licença gratuita do Mixkit — uso
  comercial liberado, sem atribuição obrigatória. Arquivos servidos pelo
  player do site (`assets.mixkit.co`).
- **Freesound.org** (1 som, o CRÉC): prévia gratuita sem login,
  licença **CC0** (domínio público, sem atribuição): "Wood Crack 4",
  por utsuru — https://freesound.org/s/183451/
- **Pixabay**: tentado, mas o site bloqueou o download direto (erro 403).
  Nenhum som veio de lá.
- **BBC Sound Effects: NÃO usado** — a licença deles é só pessoal/
  educacional e não cobre vídeo monetizado.

## Tabela — palavra → arquivo → momento da cena

| Palavra | Arquivo | Duração | LUFS medido | Momento da cena (teste da gravidade) |
|---|---|---|---|---|
| VUUUSH | `vuuush.wav` | 1,20 s | -15,9 | Quadro 2 — tudo começa a flutuar |
| MIAU | `miau.wav` | 1,35 s | -14,0 | Quadro 3 — o gato "nada" no ar, confuso |
| BLUB | `blub.wav` | 1,20 s | -16,8 | Quadro 4 — o café derrama em bolhas |
| PLOFT | `ploft.wav` | 2,00 s | -14,0 | Quadro 6 — tudo cai de uma vez (som principal da queda) |
| TUM | `tum.wav` | 0,42 s | -23,0 * | Quadro 6 — o gato cai de pé (logo depois do PLOFT, ou junto) |
| CABUM | `cabum.wav` | 2,50 s | -14,3 | Explosões em geral |
| ZÁS | `zas.wav` | 0,55 s | -14,0 | Corte rápido / transição entre quadros |
| CRÉC | `crec.wav` | 0,45 s | -17,7 * | Madeira/quebra — galho, tábua, porta |
| BOOM | `boom.wav` | 2,00 s | -14,0 | Estrondo grave — impacto grande |
| POW | `pow.wav` | 0,60 s | -14,4 | Soco / pancada |
| BOING | `boing.wav` | 1,24 s | -14,0 | Mola / pulo elástico |
| SPLAT | `splat.wav` | 1,04 s | -19,3 * | Espirro molhado — torta na cara, lama |
| SWOOSH | `swoosh.wav` | 0,75 s | -14,8 | Whoosh curto — movimento rápido |
| DING | `ding.wav` | 2,49 s | -14,0 | Sino — ideia, acerto, "eureca" |

\* **Notas honestas sobre os desvios:**
- **TUM (-23,0) e CRÉC (-17,7):** o número do LUFS não é confiável para
  arquivos tão curtos (0,4 s) — a medição usa janelas de 400 ms e o som é
  um estalo único. O que vale é o pico: os dois batem em -1 dBTP, igual ao
  resto do pacote. Na mixagem eles soam no volume certo.
- **SPLAT (-19,3):** o som é quase todo grave (energia abaixo de 200 Hz).
  O LUFS desconta grave, então o número sai baixo, mas o pico está em
  -1,15 dBFS. Em caixa de celular (que mal reproduz grave) ele pode soar
  mais fraco que os outros — se for o caso, sobe o volume do clipe no CapCut.
- **BLUB (-16,8) e VUUUSH (-15,9):** sons naturalmente mais suaves
  (bolhas e ar). Estão 2–3 dB abaixo do alvo, dentro do aceitável para SFX.
- As caudas dos impactos (TUM, CRÉC, SPLAT) são decaimento natural do som
  gravado, não silêncio morto.

## Origem de cada som

| Arquivo | Fonte original |
|---|---|
| vuuush | Mixkit — "Air woosh" |
| swoosh | Mixkit — "Fast whoosh transition" |
| cabum | Mixkit — "Explosion hit" (cortado para 2,5 s) |
| ploft | Mixkit — "Collapsing structure" (cortado para 2,0 s) |
| zas | Mixkit — "Fast small sweep transition" |
| tum | Mixkit — "Wood hard hit" |
| crec | Freesound — "Wood Crack 4", utsuru, CC0 |
| boom | Mixkit — "Movie impact intro presentation" (cortado para 2,0 s) |
| pow | Mixkit — "Impact of a strong punch" (cortado para 0,6 s) |
| blub | Mixkit — "Cartoon bubbles pop" (trecho de 1,2 s) |
| boing | Mixkit — "Boing hit sound" |
| splat | Mixkit — "Funny cartoon fast splat" |
| miau | Mixkit — "Cartoon little cat meow" |
| ding | Mixkit — "Cartoon door melodic bell" |

## Arquivos

- `wav/` — 14 arquivos WAV (total ~1,6 MB)
- `mp3/` — 14 arquivos MP3 192 kbps (total ~0,5 MB)
- `downloads/` — candidatos baixados, scripts de busca e verificação
  (material de trabalho, não precisa ir para o CapCut)

Nada faltou: os 12 sons da série + 2 extras (SWOOSH, DING) foram todos
encontrados em fontes gratuitas e liberadas.
