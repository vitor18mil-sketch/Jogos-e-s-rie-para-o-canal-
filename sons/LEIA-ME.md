# ECOS DO ALÉM — Pacote de sons para o Claude editar o Ep. 01 Corpo-Seco

Criado em 2026-12-07 por Muse, a pedido do Vitor, para mandar para o Claude (o "cloud") editar o vídeo.

## O que tem aqui

- **62 arquivos de áudio MP3 verificados, ~20 MB** — versão enxuta de 30 MB (ver nota no fim deste arquivo)
- **28 sons novos baixados da internet, com licença verificada** — sem copyright para YouTube monetizado, desde que usados DENTRO do vídeo final (não redistribuir o som puro, ver LICENCAS_E_FONTES.md)
- **34 sons que já eram seus** — o pacote do Universo da Conspiração (sintetizados por Muse, seus, sem copyright). A biblioteca real do ECOS está na pasta 01, sem duplicar aqui.

Total desta versão: ~20 MB. Todos os arquivos foram abertos e conferidos com `ffprobe` — duração e tamanho estão no `MANIFESTO.csv`.

## Pastas

| Pasta | O que é | Licença |
|---|---|---|
| `01_gravacoes_reais_PD-CC0/` | Gravações reais de campo — chuva, trovão, vento, madeira, estalos | Domínio público / CC0 — uso livre, sem crédito |
| `02_mixkit_licenca-gratuita/` | Mixkit — tempestade, vento de cemitério, batimento, impacto, whoosh, orquestra | Mixkit Free License — comercial, sem crédito |
| `03_freesound_CC0_preview/` | Freesound filtrado SÓ CC0 — drones de terror + estalos de galho/madeira | CC0 — uso livre, sem crédito. São previews MP3; o WAV completo precisa de conta grátis no Freesound (ver LICENCAS) |
| `04_seus_sons_ja_prontos/` | Seus sons: biblioteca ECOS + trilhas e SFX do Universo | Seus — sem copyright |

## Como mandar para o Claude

1. Manda o ZIP inteiro (`ecos_pacote_sons_para_claude.zip`).
2. Cola junto o arquivo `PROMPT_PARA_CLAUDE.txt` — ele já diz ao Claude quais pastas usar, as regras do ECOS e o mapa de cenas.
3. Se o Claude disser que algum som "não é bom", manda ele trocar SÓ dentro destas pastas — não buscar som aleatório na internet sem licença.

## Regras do ECOS que o Claude tem que respeitar (estão no prompt também)

- **Sons realistas, de gravações reais.** A pasta 01 é a base. Sintetizado só como cama/trilha, nunca como "voz" da criatura sozinho — som de criatura é camada de gravação real (madeira/osso/estalo) + pitch baixo.
- **Silêncio estratégico.** Nem toda cena precisa de música. Deixa respiro.
- **Batimento cardíaco SÓ em trecho da criatura.**
- **Whoosh SÓ nas 2–3 maiores transições**, sincronizado com uma mudança visual real.
- **Nada de narração / voz de personagem.** O ECOS é cinema silencioso: só texto na tela.
- **Não redistribuir os sons puros.** Mixkit / Pixabay / Freesound proíbem vender ou dar o arquivo solto como "pack de sons". Dentro do vídeo final, pode.

## O que NÃO está aqui — e por quê (importante)

- **Pixabay:** eu NÃO consegui baixar direto — o site bloqueia download por robô/curl e eu não tenho chave de API. Mas é uma das melhores fontes para você baixar no navegador. Deixei os links de busca em `LINKS_QUE_PRECISAM_DE_LOGIN.md`. Atenção: alguns sons do Pixabay estão registrados no Content ID do YouTube — guarda o link e o certificado de licença de cada arquivo que baixar de lá.
- **Biblioteca de Áudio do YouTube:** é a mais segura para YouTube, mas só entra com a SUA conta do YouTube Studio. Eu não tenho acesso. Link e passo a passo no mesmo arquivo.
- **Freesound WAV completo:** precisa de conta grátis. Os previews CC0 já estão aqui e dão para editar; para a mix final, baixa o WAV com os IDs que estão no `LICENCAS_E_FONTES.md`.
- **BBC Sound Effects: NÃO USAR.** É tentador (33 mil sons grátis), mas a licença é só para uso pessoal/educacional — NÃO pode em vídeo monetizado.
- **Zapsplat grátis: NÃO está aqui.** O plano grátis exige crédito ("Sound effects by ZapSplat") — se quiser usar, tem que botar o crédito na descrição.
- **Sons CC BY-SA do Wikimedia (sino de igreja, grilo, batimento com crédito):** deixei DE FORA de propósito. CC BY-SA obrigaria a licenciar o vídeo também em CC BY-SA, o que complica monetização. Se quiser mesmo um deles, os links estão em `LICENCAS_E_FONTES.md` com o crédito exato.

## Arquivos de referência

- `MANIFESTO.csv` — lista completa: arquivo, duração, licença, uso sugerido no Corpo-Seco, fonte.
- `LICENCAS_E_FONTES.md` — licença de cada fonte, o que pode / não pode, e os links que precisam de login.
- `MAPA_USO_CORPO_SECO.md` — cena por cena do Ep. 01: qual som usar, onde, e a que volume.
- `PROMPT_PARA_CLAUDE.txt` — cola no Claude junto com o ZIP.
# VERSÃO 30 MB — o que mudou (e o que NÃO mudou)

Esta é a versão enxuta do pacote, feita em 2026-12-07 a pedido do Vitor: o ZIP tem que ter 30 MB ou menos para mandar para o Claude.

NENHUM som foi cortado do conteúdo. O que mudou foi só tamanho de arquivo:

1. **MP3s re-encodados para 128 kbps** (estavam em 192–250 kbps). 128 kbps é o padrão de SFX para YouTube — na mix final, com a voz/música por cima, não dá para distinguir de 250 kbps. Os previews do Freesound, que já estavam abaixo de 128 kbps, foram mantidos como estavam para não perder qualidade à toa.
2. **Removidos os 6 arquivos .ogg originais** do Wikimedia — o MP3 de cada um já estava na pasta 01, era o mesmo som duas vezes.
3. **Removidas 5 cópias duplicadas** na pasta 04 (`biblioteca_ecos_*`) — era o mesmo som da pasta 01, só com outro nome. O som continua no pack, na pasta 01.
4. **Nada de trilha cortada:** a chuva longa de 5m35 continua inteira, só em 128 kbps.

Resultado: **62 arquivos MP3, ~20 MB na pasta, ZIP com menos de 30 MB.**

O pack completo original (44 MB, 73 arquivos, com .ogg + bitrates altos) continua guardado em `ecos_pacote_sons_para_claude/` — se o Claude pedir a versão WAV / original de algum som específico, me fala o nome exato que eu mando só aquele arquivo.
