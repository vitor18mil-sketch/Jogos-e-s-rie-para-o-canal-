---
name: diretor
description: Diretor do Ecos do Além. Etapa obrigatória ANTES de produzir qualquer episódio, curta, cena, teste ou jogo deste repositório. Analisa a lenda e o tipo de medo, escolhe quais skills e técnicas entram e por quê, corta o que não serve e fecha cada detalhe numa ficha.
---
# Diretor (Ecos do Além)

Pedido do criador (26/12/2026): "Sempre analise o estilo de vídeo que vai produzir e, antes de fazer, saiba certinho quais skills vai usar e por quê, sabendo cada detalhe que vai ter. Não quero que vá tacando todos os estilos em um vídeo só e acabe ficando tudo misturado, só se funcionar para o vídeo."

**Sem ficha pronta, não se gera imagem, não se renderiza e não se busca som.** Prova rápida para decidir a ficha pode.

## Passo 1: entender o episódio
- Qual lenda, de que povo e lugar? O que **não** pode ser distorcido?
- Qual é a frase única da história?
- O que a pessoa sente em cada terço: começo, meio e fim?

## Passo 2: escolher UM tipo de medo
| Medo | Como funciona | Ritmo | Não combina com |
|---|---|---|---|
| Espera (algo vai acontecer) | silêncio, luz pequena, pouca coisa se mexe | lento, quadros longos | susto seguido, câmera agitada |
| Presença (algo está ali) | vulto, som fora do quadro, detalhe que muda | médio | mostrar a criatura cedo |
| Perseguição | câmera atrás do personagem, espaço que fecha | rápido | diálogo longo |
| Tragédia (dá medo e dá pena) | rosto, objeto, memória | lento, com respiro | susto barato |

O formato já está decidido no `CLAUDE.md` (curta vertical em quadros vivos, sem narração). O Diretor não muda o formato: escolhe **como contar esta lenda dentro dele**. Um segundo medo só entra se a história virar de um para o outro.

## Passo 3: escolher as skills
O repositório tem cerca de 80 skills, e quase todas são para fazer jogos. **Usar de 2 a 4 por episódio**, cada uma com motivo:
- luz e sombra: `threejs-materials-lighting`, `lighting-design`
- neblina e efeitos de imagem: `shader-programming`
- câmera: `camera-systems`
- som e silêncio: `audio-design`
- falas e texto na tela: `dialogue-systems`
- arte e licenças: `create-game-assets`, `pixel-art`

Se for um **jogo**, começar pela `router`: ela escolhe pelo motor e pela tarefa. O resto da ficha vale igual.

- **Técnicas de movimento:** 1 principal e no máximo 2 de apoio no episódio inteiro.
- **Lista do que fica de fora e por quê.** É obrigatória.

## Passo 4: travar o visual
Paleta do lugar da lenda, a fonte de luz principal (uma só: lampião, lua, fogo), câmera, clima, como o texto aparece, o som que se repete, e onde fica o **silêncio**. Seguir `direcao-de-arte.md`.

## Passo 5: quadro por quadro
| Tempo | O que se vê | O que se sente | O que se mexe | Texto | Som | Como vira o próximo |
|---|---|---|---|---|---|---|

Quadro que não aumenta o medo nem conta a história sai.

## Passo 6: teste da mistura (tudo "sim" para produzir)
- [ ] Dá para dizer o estilo em uma palavra?
- [ ] Um quadro do começo, um do meio e um do fim parecem da mesma obra?
- [ ] Cada técnica tem motivo, e tirar qualquer uma pioraria o resultado?
- [ ] No máximo 1 técnica principal e 2 de apoio?
- [ ] A ideia é nossa? Referência serve para aprender técnica, nunca para refazer.
- [ ] Imagens, sons e fontes têm licença que serve para publicar?
- [ ] A cultura de origem foi respeitada, com fonte pesquisada?
- [ ] Sons são gravações reais livres, e o brilho médio fica entre 25 e 45?

## Passo 7: mostrar e produzir
- Salvar a ficha em `episodios/<numero>-<nome>-ficha.md`.
- Mandar um resumo curto, em português simples: **estilo, por que esse, o que vai ter, o que ficou de fora**. O criador trabalha pelo celular: basta ele responder no chat. Esperar o ok.
- Mudou algo no meio? Muda primeiro na ficha.
- Na revisão final, comparar com a ficha. **O que está no vídeo e não está na ficha sai.**
