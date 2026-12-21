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

## Se a IA insistir em errar

| Problema | O que dizer |
|---|---|
| Desenha a folha inteira | "Apenas UMA pose, uma figura só na imagem" |
| Põe xadrez no fundo | "O fundo deve ser magenta sólido #FF00FF, cor chapada, não um padrão" |
| Põe moldura ou texto | "Sem moldura, sem borda, sem rótulo, sem texto de nenhum tipo" |
| Muda o personagem | "Copie exatamente o personagem da imagem anexada: mesma roupa, mesmas cores, mesmo rosto" |
| Fica borrado | "Pixel art nítida, pixels quadrados visíveis, sem desfoque" |
