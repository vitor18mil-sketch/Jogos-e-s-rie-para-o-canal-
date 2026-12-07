# Personagens — Ep. 1 Corpo-Seco

Guia para desenhar os personagens fora daqui (Pixilart, Pixel Studio, Pixly,
dotpict, IA de imagem ou artista contratado) e mandar para mim usar na cena.

---

## 1. Regras que valem para TODOS

### Tamanho
| O quê | Tamanho | Por quê |
|---|---|---|
| **Sprite do mundo** | **32 × 48 px** | O personagem ocupa ~1/8 da altura da tela. Mais que isso não se vê; menos, não dá pra desenhar nada. |
| **Retrato de diálogo** | **200 × 280 px** | Aparece grande no canto da tela. Aqui pode caprichar: é ilustração, não precisa ser pixel art. |

### Formato do arquivo
- **PNG com fundo transparente** (nunca fundo branco ou preto).
- Animação: **cada quadro num PNG separado**, nomeados `nome_acao_01.png`,
  `nome_acao_02.png`… OU todos numa **tira horizontal** (quadros lado a lado,
  todos do mesmo tamanho).
- Me diga o tamanho do quadro se mandar em tira.

### Luz
**A luz vem do lampião, à direita e abaixo do rosto.** Então:
- Lado **direito** do personagem: mais claro e mais quente
- Lado **esquerdo**: mais escuro e mais frio
- **Por baixo do queixo e do chapéu: claro** (a luz vem de baixo) — é isso que
  dá o ar sinistro

### Sombreado (importante)
Use **5 tons por material**, não 2. E não faça só "a mesma cor mais escura":
- **Sombra puxa para o roxo/azul** (frio)
- **Luz puxa para o amarelo/laranja** (quente)

### Contorno
Nada de contorno preto uniforme em volta de tudo. Use **contorno seletivo**:
- Onde está na sombra: contorno bem escuro
- Onde a luz bate: contorno na cor do próprio material, só mais escuro
- Em algumas partes iluminadas: **sem contorno nenhum**

### Silhueta
Teste: **pinte o personagem todo de preto.** Se ainda der pra reconhecer quem é,
a silhueta está boa. Se virar um borrão, mude a forma (chapéu mais largo, casaco
mais aberto, um objeto na mão).

---

## 2. Paletas prontas (copie os códigos)

Já calculadas com o giro de matiz correto. Da sombra para a luz:

| Material | Sombra | Escuro | Base | Claro | Luz |
|---|---|---|---|---|---|
| Pele velha | `#331920` | `#5b2e30` | `#824c43` | `#a77359` | `#bba081` |
| Pele seca (criatura) | `#22161a` | `#3e292b` | `#5b403b` | `#785d4e` | `#95805f` |
| Casaco marrom | `#211218` | `#3d2226` | `#5a3632` | `#785341` | `#957750` |
| Calça escura | `#0f0e16` | `#261b2a` | `#3d2937` | `#50373a` | `#635345` |
| Barba grisalha | `#2f3640` | `#4a5158` | `#6b6f70` | `#93928c` | `#c0bdb2` |
| Batina preta (padre) | `#0b0a10` | `#1f1722` | `#34252f` | `#453435` | `#564c43` |
| Xale da mãe | `#161118` | `#2b1f29` | `#3e2d34` | `#513c3c` | `#63554b` |
| Metal do lampião | `#22262c` | `#3d4046` | `#5e5a52` | `#8c7f63` | `#c9b584` |
| Chapéu de palha | `#281a21` | `#4b2d33` | `#70433e` | `#966a4d` | `#b69d63` |
| Chama / vidro | — | — | `#8a5a1e` | `#e8a855` | `#ffd08a` |

**Cuidado com branco puro:** nada acima de `#c8c5bc`. Branco vira mancha no
escuro e estoura na tela.

---

## 3. O COVEIRO — protagonista

**Quem é:** homem velho, uns 60 anos, magro, curvado de tanto cavar. Cansado,
não assustado. Fé simples. Não é herói: só quer que aquilo acabe.

**Como é:**
- Chapéu de palha gasto, **aba larga e torta** (é o que dá a silhueta)
- Barba grisalha por fazer
- Camisa de pano grosso, mangas arregaçadas, suja de terra
- Calça larga presa por corda
- Botas pesadas de barro
- **Uma pá** — sempre. Na mão ou apoiada no ombro.
- **Um lampião** na outra mão

**O que precisa ser desenhado (sprite 32×48):**

| Ação | Quadros | Observação |
|---|---|---|
| **Parado, respirando** | 4 | Só o peito e os ombros sobem 1 px. O resto NÃO se mexe. |
| **Andando (de frente)** | 4 ou 8 | Contato, passagem, contato, passagem |
| **Andando (de costas)** | 4 ou 8 | Para quando ele se afasta |
| **Cavando** | 6 | Levanta a pá, crava, puxa a terra |
| **Correndo** | 6 ou 8 | Para a cena da corrida |
| **Assustado, recuando** | 3 | Um passo para trás, braço à frente |

> **Regra de ouro da animação:** 4 quadros bem feitos valem mais que 12
> mal feitos. E na caminhada a **cabeça não pode subir mais de 1 px**, ou ele
> parece crescer e encolher.

**Retrato (200×280):** rosto e ombros, luz vindo de baixo (do lampião). Olhos
cansados, rugas fundas. Duas versões: **neutro** e **apavorado**.

---

## 4. O PADRE

**Quem é:** homem de meia-idade, limpo, assustado. Sabe mais do que diz.
Recusa-se a entrar no cemitério. **Morre no episódio.**

**Como é:** batina preta, colarinho branco (o único ponto claro), terço na mão,
cabelo penteado, barba feita.

**Sprite 32×48:** parado respirando (4 quadros). Ele quase não se move.

**Retrato (200×280):** duas versões — **falando, sem encarar** (os olhos
desviam) e **de olhos baixos**.

**Versão morta (importante):** o mesmo personagem **ressecado** — batina folgada
num corpo murcho, boca aberta, olhos fundos. Use a paleta "pele seca".
Só 1 quadro, parado.

---

## 5. A MÃE

**Quem é:** mulher muito velha. **Não chora. Não grita.** Está esperando há
dias. É ela quem fecha a porta no final.

**Como é:** vestido escuro simples, xale sobre os ombros, cabelo preso, mãos
nodosas. Postura **reta** — ela não se curva.

**Sprite 32×48:** parada (4 quadros, respiração quase imperceptível) e
levantando da cadeira (4 quadros).

**Retrato (200×280):** **o retrato mais importante do episódio.** Ela abre a
porta e olha o que o filho virou. Três versões:
1. **Neutra**, esperando
2. **Olhando** — reconhecendo
3. **Decidida** — a hora da fala *"Eu também não te quero."*

> Nenhuma delas pode ter lágrima. A força dela é **não chorar**.

---

## 6. ZÉ TONHO — o bêbado (morre na abertura)

**Quem é:** homem comum, meia-idade, voltando de uma bebedeira. Morre nos
primeiros 50 segundos. Só serve para mostrar o que a criatura faz.

**Como é:** camisa aberta, chinelo, andar torto.

**Sprite 32×48:** andando bêbado (6 quadros, cambaleando) e parado.
**Não precisa de retrato.**

**Versão morta:** corpo ressecado caído na beira da estrada. 1 quadro.

---

## 7. O CORPO-SECO — a criatura

**A regra mais importante: o rosto NUNCA é mostrado inteiro.**
Isso não é economia de trabalho. É a decisão de terror do episódio.

**Como é:**
- Corpo humano **ressecado**: pele colada no osso, rachada
- Membros compridos demais, articulações erradas
- **Sem olhos visíveis** — só buracos escuros
- Boca aberta e travada
- Roupa esfarrapada do enterro

**Sprite 32×48 (ou 40×48 se os braços esticarem):**

| Ação | Quadros | Fase |
|---|---|---|
| **Arrastando-se** | 6 | Começo — ainda fraco |
| **Levantando** | 6 | Depois das primeiras mortes |
| **Andando torto** | 6 | Meio do episódio |
| **Correndo** | 8 | Final — ela está rápida |

**Importante:** ela fica **mais rápida a cada morte**. A animação de arrastar e
a de correr precisam parecer a mesma criatura em estados diferentes.

**Retrato:** **não faça.** Ela nunca aparece em close.

---

## 8. Resumo do que mandar

| Prioridade | Item |
|---|---|
| 🥇 | Coveiro: sprite parado + andando + retrato neutro |
| 🥈 | Criatura: arrastando + andando |
| 🥉 | Mãe: sprite parado + os 3 retratos |
| 4º | Padre: sprite + 2 retratos + versão morta |
| 5º | Zé Tonho: andando bêbado + versão morta |

**Comece pelo coveiro parado.** Com um sprite só eu já consigo montar uma cena
e te mostrar como ficou, antes de você desenhar o resto.

Manda aqui no chat, em PNG com fundo transparente. Se vier em outro formato ou
resolução, eu converto.
