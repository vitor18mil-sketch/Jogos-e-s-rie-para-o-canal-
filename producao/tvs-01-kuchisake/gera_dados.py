# Gera dados.js (palavras com tempo, grupos de legenda, palavras fortes) a partir de voz_tempos.json.
# Uso: python3 producao/tvs-01-kuchisake/gera_dados.py
import json, os
A = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(A, 'voz_tempos.json'))); P = d['palavras']
# correções do que o reconhecimento de voz ouviu errado (índice → texto)
CORR = {6: 'Kuchisake-onna.', 7: None, 24: '23h40', 195: 'hostel', 216: 'E', 217: 'sussurra:', 233: '"Mais', 234: 'ou…"', 235: 'Mais ou o', 236: 'quê?', 268: 'Você', 273: 'corrido?'}
# palavras fortes (vermelho na legenda), já nos índices finais
FORTE = {6, 13, 14, 17, 36, 45, 48, 62, 84, 89, 98, 101, 143, 146, 149, 157, 171, 179, 203, 210, 220, 223, 228, 241, 243, 254, 257, 267, 270, 273}
pal = []
for i, w in enumerate(P):
    t = CORR.get(i, w['p'])
    if t is None: pal[-1]['f'] = w['f']; continue
    pal.append({'p': t, 'i': w['i'], 'f': w['f'], 'forte': i in FORTE, 'ela': w.get('ela', 0)})
# grupos de até 3 palavras; quebra na pontuação ou em pausa > 0,45 s
grupos, g = [], []
for j, w in enumerate(pal):
    g.append(j); prox = pal[j + 1] if j + 1 < len(pal) else None
    fim = w['p'][-1] in '.,?!:…"' or len(g) == 3 or prox is None or prox['i'] - w['f'] > 0.45 or prox['ela'] != w['ela']
    if fim: grupos.append(g); g = []
G = []
for k, g in enumerate(grupos):
    ini = pal[g[0]]['i'] - 0.05; fim = min(pal[g[-1]]['f'] + 0.5, grupos[k + 1] and pal[grupos[k + 1][0]]['i'] - 0.05) if k + 1 < len(grupos) else pal[g[-1]]['f'] + 0.8
    G.append({'ini': round(ini, 3), 'fim': round(fim, 3), 'w': g})
open(os.path.join(A, 'dados.js'), 'w').write('// gerado por gera_dados.py\nexport const DUR_VOZ = %s;\nexport const PAL = %s;\nexport const GRUPOS = %s;\n' % (d['dur'], json.dumps(pal, ensure_ascii=False), json.dumps(G)))
print(len(pal), 'palavras,', len(G), 'grupos')
