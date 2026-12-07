# Pedidos prontos para gerar os sprites (Gemini / ChatGPT / outra IA)

## As 3 regras que fazem funcionar

1. **Uma pose por imagem.** Nunca peça a folha inteira: a IA não mantém o
   personagem igual entre quadros.
2. **Fundo magenta chapado (`#FF00FF`)**, não "transparente". A IA finge
   transparência desenhando um xadrez cinza — que são pixels pintados, não
   transparência. Magenta puro não existe no personagem, então eu removo com
   precisão total.
3. **Anexe a primeira imagem** em todos os pedidos seguintes e diga
   "mesmo personagem desta imagem". É isso que mantém a consistência.

---

## BLOCO TÉCNICO — cole no FIM de todo pedido

```
REQUISITOS TÉCNICOS (obrigatórios):
- Fundo 100% magenta puro liso (#FF00FF), sem xadrez, sem gradiente, sem sombra no fundo
- Imagem quadrada, 1024x1024, formato PNG (não JPG)
- Personagem centralizado, corpo inteiro, pés encostando na borda de baixo
- SEM texto, SEM rótulo, SEM moldura, SEM painel, SEM grade, SEM marca d'água
- Uma pose só, um personagem só
- Pixel art com paleta limitada e contornos nítidos (sem desfoque, sem anti-aliasing suave)
```

---

## PEDIDO 1 — a base (faça este primeiro)

```
Crie um sprite de pixel art de um personagem para um jogo de terror.

PERSONAGEM: um coveiro velho, uns 60 anos, magro e curvado de tanto cavar.
Rosto marcado, barba grisalha por fazer, olhar cansado — não assustado.

ROUPA: chapéu de palha gasto de aba larga e torta; casaco de pano grosso,
surrado e sujo de terra; calça larga; botas pesadas enlameadas.

OBJETOS: um lampião a óleo aceso na mão DIREITA (luz quente alaranjada);
uma pá apoiada no ombro ESQUERDO.

POSE: de pé, parado, visto de FRENTE, levemente de cima (câmera em 3/4 de
cima, como em jogos de RPG — vê-se o rosto e um pouco do chão).

LUZ: a única fonte é o lampião, vindo de baixo e da direita. O lado direito
fica quente e iluminado, o esquerdo escuro e frio. Embaixo do queixo e da
aba do chapéu a luz bate de baixo (ar sinistro).

CORES: paleta escura e terrosa — marrons sujos, cinzas frios. Sombras puxam
para o roxo, luzes puxam para o laranja. Nada de branco puro.

[cole aqui o BLOCO TÉCNICO]
```

---

## PEDIDOS SEGUINTES — anexe a imagem do pedido 1

### 2. Respiração (4 quadros, um por vez)

Peça **um de cada vez**, mudando só o número:

```
Mesmo personagem da imagem anexada, exatamente as mesmas cores, roupa,
chapéu, lampião e pá.

Esta é a pose de RESPIRAÇÃO, quadro [1 de 4 / 2 de 4 / 3 de 4 / 4 de 4].
A ÚNICA diferença entre os quadros é o peito e os ombros subindo e descendo
muito pouco (1 ou 2 pixels). Os pés, as mãos, o chapéu e a pá NÃO se movem.
Quadro 1 = totalmente relaxado. Quadro 2 = peito começando a subir.
Quadro 3 = peito no ponto mais alto. Quadro 4 = voltando ao relaxado.

Mesmo enquadramento, mesmo tamanho, mesma posição na imagem.

[cole aqui o BLOCO TÉCNICO]
```

### 3. Caminhando de frente (4 quadros)

```
Mesmo personagem da imagem anexada, de FRENTE, caminhando na direção da
câmera. Quadro [1 / 2 / 3 / 4] de 4:
1 = pé direito à frente tocando o chão
2 = pernas passando uma pela outra, corpo 1 pixel mais alto
3 = pé esquerdo à frente tocando o chão
4 = pernas passando de novo, corpo 1 pixel mais alto

A cabeça NÃO pode subir mais de 1 pixel entre os quadros.
Mesmo tamanho e mesma posição na imagem em todos.

[cole aqui o BLOCO TÉCNICO]
```

### 4. Cavando (4 quadros)

```
Mesmo personagem da imagem anexada, visto de LADO (perfil), cavando com a
pá. Quadro [1 / 2 / 3 / 4] de 4:
1 = ereto, pá levantada acima da cintura
2 = cravando a pá na terra, corpo inclinado à frente
3 = fazendo força, pá enterrada, joelhos dobrados
4 = levantando a terra na pá, corpo voltando a subir

O lampião está no chão, aceso, iluminando de baixo.

[cole aqui o BLOCO TÉCNICO]
```

### 5. Assustado, recuando (3 quadros)

```
Mesmo personagem da imagem anexada, de FRENTE, recuando de susto.
Quadro [1 / 2 / 3] de 3:
1 = corpo começando a se inclinar para trás, olhos arregalados
2 = um passo atrás, braço livre erguido à frente do corpo
3 = recuado, lampião trêmulo, boca entreaberta

A pá caiu — não aparece a partir do quadro 2.

[cole aqui o BLOCO TÉCNICO]
```

---

## RETRATO — para as cenas de diálogo

O retrato é diferente: **não precisa ser pixel art**, pode ser ilustração
caprichada. É o momento em que o público vê o rosto de perto.

```
Crie um retrato ilustrado do mesmo personagem da imagem anexada, para uma
cena de diálogo de um jogo de terror.

ENQUADRAMENTO: do peito para cima, rosto bem visível, levemente de lado,
olhando para fora do quadro.

LUZ: vinda de BAIXO, quente e alaranjada, como se um lampião estivesse
no chão à frente dele. O topo da cabeça fica escuro.

ESTILO: ilustração digital com traço limpo e sombreado suave, cores
escuras e terrosas, clima de terror. NÃO é pixel art.

EXPRESSÃO: [cansado e resignado / apavorado, olhos arregalados]

[cole aqui o BLOCO TÉCNICO, mas troque "pixel art com paleta limitada e
contornos nítidos" por "ilustração digital de traço limpo"]
```

---

## Ordem recomendada

| Prioridade | O quê | Por quê |
|---|---|---|
| 🥇 | Pedido 1 (a base) | Tudo depende dele |
| 🥈 | Respiração, 4 quadros | É o que o primeiro vídeo precisa |
| 🥉 | Retrato cansado | Para o sistema de diálogo |
| 4º | Caminhando, 4 quadros | |
| 5º | Cavando e assustado | |

**Mande para mim em PNG.** Se vier em JPG ou com o fundo errado, eu conserto
— só avise como veio.

---

## Se a IA insistir em errar

| Problema | O que dizer |
|---|---|
| Desenha a folha inteira | "Apenas UMA pose, uma figura só na imagem" |
| Põe xadrez no fundo | "O fundo deve ser magenta sólido #FF00FF, cor chapada, não um padrão" |
| Põe moldura ou texto | "Sem moldura, sem borda, sem rótulo, sem texto de nenhum tipo" |
| Muda o personagem | "Copie exatamente o personagem da imagem anexada: mesmo chapéu, mesma cor de casaco, mesma barba" |
| Fica borrado | "Pixel art nítida, pixels quadrados visíveis, sem desfoque" |
