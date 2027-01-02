"""Gera as imagens de um episódio com o gerador de imagens do Gemini (API do AI Studio).

Lê a chave da variável de ambiente GEMINI_API_KEY (nunca imprime a chave).
Lê os pedidos de um JSON:
  {"estilo": "...", "quadros": [{"id": "02", "pedido": "...", "anexos": ["personagens/originais/x.jpg"]}]}

Uso:
  python3 ferramentas/gerar_imagens.py PEDIDOS.json PASTA_SAIDA [--versoes 3] [--so 02,07] [--modelo NOME]
  python3 ferramentas/gerar_imagens.py --listar      (mostra os modelos de imagem disponíveis)
"""
import argparse, base64, json, mimetypes, os, sys, time, urllib.request, urllib.error

API = 'https://generativelanguage.googleapis.com/v1beta'


def chamar(url, corpo=None):
    chave = (os.environ.get('GEMINI_API_KEY') or '').strip().strip('"\'').strip()
    if chave.startswith('GEMINI_API_KEY='):
        chave = chave.split('=', 1)[1].strip().strip('"\'')
    if not chave:
        sys.exit('GEMINI_API_KEY não está definida nesta sessão (abra uma sessão nova depois de salvar a chave).')
    dados = json.dumps(corpo).encode() if corpo is not None else None
    req = urllib.request.Request(url, data=dados, headers={'x-goog-api-key': chave, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f'HTTP {e.code}: {e.read().decode()[:600]}')


def modelos_de_imagem():
    out = chamar(f'{API}/models?pageSize=200')
    return [m['name'].split('/', 1)[1] for m in out.get('models', [])
            if 'image' in m['name'] and 'generateContent' in m.get('supportedGenerationMethods', [])]


def gerar(modelo, texto, anexos, proporcao='9:16'):
    partes = [{'text': texto}]
    for a in anexos:
        mime = mimetypes.guess_type(a)[0] or 'image/png'
        partes.append({'inline_data': {'mime_type': mime, 'data': base64.b64encode(open(a, 'rb').read()).decode()}})
    corpo = {'contents': [{'parts': partes}],
             'generationConfig': {'responseModalities': ['TEXT', 'IMAGE'], 'imageConfig': {'aspectRatio': proporcao}}}
    out = chamar(f'{API}/models/{modelo}:generateContent', corpo)
    for c in out.get('candidates', []):
        for p in c.get('content', {}).get('parts', []):
            d = p.get('inlineData') or p.get('inline_data')
            if d:
                return base64.b64decode(d['data'])
    raise RuntimeError('sem imagem na resposta: ' + json.dumps(out)[:600])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('pedidos', nargs='?'); ap.add_argument('saida', nargs='?')
    ap.add_argument('--versoes', type=int, default=3); ap.add_argument('--so', default='')
    ap.add_argument('--modelo', default=''); ap.add_argument('--listar', action='store_true')
    a = ap.parse_args()
    if a.listar:
        print('\n'.join(modelos_de_imagem())); return
    cfg = json.load(open(a.pedidos))
    modelo = a.modelo or next(iter(modelos_de_imagem()), None)
    if not modelo:
        sys.exit('nenhum modelo de imagem disponível para esta chave')
    print('modelo:', modelo)
    os.makedirs(a.saida, exist_ok=True)
    so = set(a.so.split(',')) if a.so else None
    for q in cfg['quadros']:
        if so and q['id'] not in so:
            continue
        texto = q['pedido'] + '\n\n' + cfg['estilo']
        if q.get('anexos'):
            texto += ('\n\nAs imagens anexadas são folhas de referência do personagem (várias poses, fundo magenta): '
                      'use só a aparência (rosto, roupa, cores). Desenhe UMA cena nova, na pose descrita, sem fundo magenta.')
        for v in range(a.versoes):
            dest = f"{a.saida}/quadro_{q['id']}_{'abcdefgh'[v]}.png"
            if os.path.exists(dest):
                continue
            for tentativa in range(3):
                try:
                    img = gerar(modelo, texto, q.get('anexos', []), cfg.get('proporcao', '9:16'))
                    open(dest, 'wb').write(img)  # só cria o arquivo se a geração deu certo
                    print('ok', dest, flush=True); break
                except Exception as e:
                    print('erro', dest, str(e)[:300], flush=True); time.sleep(5 * (tentativa + 1))


if __name__ == '__main__':
    main()
