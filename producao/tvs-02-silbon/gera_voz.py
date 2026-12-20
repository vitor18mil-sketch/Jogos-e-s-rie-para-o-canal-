# Gera a narração na ElevenLabs, um arquivo por bloco. Uso: python3 gera_voz.py [ID ...] [--seed N]
import json, os, sys, urllib.request
d = json.load(open('narracao_falas.json'))
ids = [a for a in sys.argv[1:] if not a.startswith('--')]
P = d['parametros']; seed = P['seed']
if '--seed' in sys.argv: seed = int(sys.argv[sys.argv.index('--seed') + 1])
os.makedirs('narracao_11labs', exist_ok=True)
for b in d['blocos']:
    if ids and b['id'] not in ids: continue
    saida = f"narracao_11labs/{b['id']}.mp3"
    if os.path.exists(saida) and not ids: print('já existe', saida); continue
    corpo = {"text": b['texto'], "model_id": P['model_id'], "language_code": b.get('language_code', P['language_code']),
             "voice_settings": P['voice_settings'], "seed": seed}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{d['vozes'][b['voz']]}?output_format={P['output_format']}",
        data=json.dumps(corpo).encode(), headers={"xi-api-key": os.environ['ELEVENLABS_API_KEY'], "Content-Type": "application/json"})
    try:
        dados = urllib.request.urlopen(req, timeout=180).read()
    except urllib.error.HTTPError as e:
        print('ERRO', b['id'], e.code, e.read()[:300]); continue
    open(saida, 'wb').write(dados); print('ok', saida, len(dados))
