# Ecos do Além — contexto do projeto

Leia isto no início de toda sessão. Responda sempre em português (Brasil).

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

## Formato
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
