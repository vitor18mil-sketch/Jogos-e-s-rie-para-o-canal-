# Gera dados.js (legendas) a partir de narracao_11labs/palavras_final.json. O índice de PAL = índice da palavra (usado nos planos).
# O texto vem do ROTEIRO (o Whisper erra "Krampus", "tomte" etc.): aqui só corrigimos a grafia por índice.
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(AQUI, 'narracao_11labs/palavras_final.json')))
FIX = {46: None, 65: 'Se', 75: 'Os', 82: 'pra', 1: 'TVs.', 5: 'caça…', 10: 'KRAMPUS!', 11: 'TOMTE.', 12: 'Onze e', 13: 'quarenta e oito', 38: 'manteiga:', 39: '“Põe', 45: 'pro', 47: 'tomte.”', 53: 'pote', 57: 'E ri.', 59: 'avisa:',
  60: '“Hoje', 64: 'Krampus.', 71: 'máscara…', 74: 'da…”', 85: 'desfile.', 88: 'acaba.', 89: 'Todo', 94: 'Menos', 96: 'Na', 97: 'neve…', 98: 'marca', 101: 'Nas', 103: 'um', 104: 'cesto.', 105: 'Pra', 107: None,
  109: 'que', 119: 'trenó.', 120: 'Os', 121: 'sinos', 123: 'e', 125: 'Seu', 133: 'pé.', 134: 'Ele', 136: 'arrasta!', 140: 'pousada.', 141: 'Você', 144: 'batente.', 145: '“Não', 147: 'da…”', 148: 'Da', 149: 'casa.',
  150: 'Ele', 151: 'puxa.', 152: 'Seus', 155: 'Aí…', 156: 'silêncio.', 157: 'Nem', 159: 'vento.', 160: 'O', 161: 'Krampus', 164: 'chegando.', 165: 'O', 166: 'tomte…', 177: 'criança.', 178: 'Barba', 179: 'branca.', 180: 'Gorro',
  183: 'Krampus', 186: 'a corrente…', 187: 'no', 198: 'Segura', 201: 'Com', 208: 'Um.', 209: 'Dois.', 210: 'Três.', 211: 'Quatro.', 212: 'Cinco.', 213: 'Seis.', 214: 'Sete.', 215: 'Sem', 216: 'sino…', 217: 'ele',
  226: 'floresta.', 228: None, 229: 'Acabou.', 231: 'tomte', 237: 'E', 238: 'você.', 240: 'cozinha…', 241: 'o', 244: 'manteiga.', 245: 'Fechado.', 246: 'Você', 249: 'lenda,', 254: 'manteiga…', 256: 'tomte',
  267: 'fora,', 270: 'Krampus', 271: 'tá…', 275: 'dentro,', 278: 'tomte?'}
FORTE = {5, 9, 33, 47, 57, 68, 95, 100, 110, 124, 127, 136, 144, 149, 154, 156, 170, 181, 188, 197, 202, 208, 209, 210, 211, 212, 213, 214, 223, 227, 238, 245, 259, 275}
SEM = {10, 11}   # os nomes aparecem nas TVs da roleta
FIM = 999   # a pergunta final continua legendada; o cartão aparece por cima
pal = []
for i, (w, a, b, bl) in enumerate(P):
    p = FIX.get(i, w)
    if p is None: pal[-1]['f'] = b; pal.append({'p': '', 'i': a, 'f': b, 'forte': False, 'ela': 0, 'sem': True}); continue
    pal.append({'p': p, 'i': round(a, 3), 'f': round(b, 3), 'forte': i in FORTE, 'ela': 1 if bl in ('D1', 'D2') else 0, 'sem': i in SEM})
pal[94]['i'] = round(P[95][1] - 0.45, 3)   # "Menos": o Whisper juntou a pausa antes da palavra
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
