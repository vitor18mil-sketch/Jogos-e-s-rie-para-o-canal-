# Gera dados.js (legendas) a partir de narracao_11labs/palavras_final.json.
# O texto vem do ROTEIRO (o Whisper erra "El Silbón", "Llanos" etc.): aqui só corrigimos a grafia por índice.
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(AQUI, 'narracao_11labs/palavras_final.json')))
FIX = {5: 'VOCÊ!', 6: 'EL', 7: 'SILBÓN!', 128: 'o', 8: 'Llanos', 9: None, 13: 'tá', 15: 'live:', 16: '“A', 21: 'mundo”.', 23: 'assistindo:', 24: 'três.', 25: 'Uma', 29: 'mãe.', 30: 'Um', 34: 'avisa:',
  35: 'Assobio', 36: 'perto…', 37: 'relaxa.', 38: 'Assobio', 39: 'longe…', 44: 'o', 45: 'gerador.', 46: 'Você', 49: 'vaca.', 50: 'Ela', 52: 'encara.', 53: 'Você', 56: 'volta.', 57: 'Ela', 58: 'ganha.',
  59: 'Aí…', 61: 'assobio.', 62: 'Dó,', 63: 'ré,', 64: 'mi,', 65: 'fá,', 66: 'sol,', 67: 'lá,', 68: 'si…', 69: 'Pertinho', 72: 'ouvido.', 73: 'Ufa.', 74: 'Perto…', 78: 'longe.',
  79: 'Comentário', 82: 'mãe:', 83: '“Filho,', 91: 'fundo?”', 93: 'olha.', 94: 'Nada.', 95: 'Só', 101: 'grama.', 102: 'Do', 106: 'piscina.', 107: 'Na', 110: 'vila,', 115: 'sozinho.', 116: 'Com', 118: 'cadeira.',
  125: 'bêbados…', 127: 'e chupa', 126: None, 129: 'umbigo', 134: 'cachaça.', 137: 'volta.', 138: 'Agora', 139: 'longe.', 140: 'Quase', 141: 'sumindo.', 142: 'Se', 143: 'ouvir', 144: 'longe…',
  148: 'terminou.', 149: 'A', 151: 'cai.', 152: 'O', 154: 'sumiu.', 158: 'conta:', 159: 'um…', 160: 'dois…', 161: 'três…', 162: 'Os', 166: 'dele.', 168: 'saco.', 169: 'Pra', 170: 'sempre.', 173: 'perto.',
  175: 'corre!', 176: 'Sua', 177: 'mãe:', 178: '“Corre', 182: 'Davi.”', 188: 'dormindo:', 189: 'CACHORRO!', 190: 'PIMENTA!', 196: 'pimenta.', 197: 'No', 202: 'velho:', 205: 'quilos.', 206: 'A', 208: 'late.',
  214: 'metros…', 215: 'trava.', 216: 'Com', 224: 'pimenta!', 225: 'Ele', 226: 'assobia', 227: None, 228: 'desafinado…', 231: 'Eso…', 232: 'Princesa…', 236: 'vídeo.', 237: 'UM', 238: 'MILHÃO', 240: 'views!',
  242: 'comentário,', 247: 'foto:', 248: '“Dó, ré,', 249: 'mi…', 250: 'parte', 251: 'dois?”', 254: 'fora…', 256: 'longe…', 258: 'assobia.', 259: None}
FORTE = {5, 7, 15, 19, 42, 58, 61, 69, 88, 99, 106, 118, 125, 129, 139, 144, 154, 163, 170, 173, 175, 189, 190, 196, 203, 209, 211, 215, 220, 224, 230, 238, 246, 247, 251, 258}
SEM = {6, 7}   # o nome aparece na TV da roleta
FIM = 123.95   # dali em diante o cartão final mostra a pergunta
pal = []
for i, (w, a, b, bl) in enumerate(P):
    if a >= FIM: break
    p = FIX.get(i, w)
    if p is None: pal[-1]['f'] = b; pal.append({'p': '', 'i': a, 'f': b, 'forte': False, 'ela': 0, 'sem': True}); continue
    pal.append({'p': p, 'i': round(a, 3), 'f': round(b, 3), 'forte': i in FORTE, 'ela': 1 if bl in ('V1', 'V2') else 0, 'sem': i in SEM})
# grupos de 2–4 palavras: quebra em pontuação, em pausa > 0,35 s ou ao mudar de voz
grupos, cur = [], []
for j, w in enumerate(pal):
    if w['sem'] and not w['p']: continue
    if cur:
        a = pal[cur[-1]]
        if (a['p'][-1] in '.,:!?…”' or w['i'] - a['f'] > 0.35 or w['ela'] != a['ela'] or len(cur) >= 3 or w['sem'] != a['sem']):
            grupos.append(cur); cur = []
    cur.append(j)
if cur: grupos.append(cur)
G = [{'ini': pal[c[0]]['i'], 'fim': pal[c[-1]]['f'], 'w': c} for c in grupos]
with open(os.path.join(AQUI, 'dados.js'), 'w') as f:
    f.write('// gerado por gera_dados.py\nexport const PAL = ' + json.dumps(pal, ensure_ascii=False) + ';\nexport const GRUPOS = ' + json.dumps(G) + ';\n')
print(len(pal), 'palavras,', len(G), 'grupos')
