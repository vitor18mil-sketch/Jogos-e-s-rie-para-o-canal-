# Cama musical fixa do canal (ElevenLabs Music, music_v1). Gera UMA vez; o loop e a EQ são feitos depois (loop_cama.py).
# Uso: python3 -I sons/13_cama_musical_elevenlabs/gera_cama.py   (chave em ELEVENLABS_API_KEY; ~900 créditos/min)
import os, json, urllib.request
A = os.path.dirname(os.path.abspath(__file__))
FIM = (" Quiet overall mix, low dynamic range, gentle high-cut, nothing sharp or loud, leaving space in the midrange for a human voice."
       " Constant intensity from start to end: no intro, no build-up, no drops, no ending, so it can loop seamlessly.")
PEDIDOS = {
 'A_caixinha': "Hypnotic dark ambient loop used as a quiet bed under horror story narration. Instrumental only, no vocals. 70 BPM, E minor. "
   "A slightly out-of-tune antique music box, soft and muted, mid-low register with rounded attack and no bright high notes, repeats the same simple 8-note melody over and over, "
   "with soft tape wobble and gentle reverb. Underneath, a deep continuous dark drone with very subtle metallic textures and low wind that never resolves. "
   "A very soft, slow sub-bass pulse every 4 seconds, like a distant heartbeat. Mostly low frequencies, dull and warm. Sparse, minimal, eerie and mesmerizing." + FIM,
 'B_ninar': "Slowed and reverberated dark lullaby loop used as a quiet bed under horror story narration. Instrumental only, no vocals. 66 BPM, D minor. "
   "A detuned celesta and a soft toy piano, low register, muted, warm, soft attack, repeat the same short 6-note lullaby motif endlessly, slightly behind the beat, drenched in reverb. "
   "A warm deep sub-bass 808 hits softly once per bar, giving a slow dark phonk feeling without becoming a beat; no percussion other than the soft sub-bass. "
   "Low dark pad and very low vinyl crackle underneath. Hypnotic, eerie, minimal." + FIM,
}
for nome, p in PEDIDOS.items():
    out = os.path.join(A, f'cama_{nome}.mp3')
    if os.path.exists(out): print('já existe', out); continue
    req = urllib.request.Request('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192', method='POST',
        data=json.dumps({'prompt': p, 'music_length_ms': 45000, 'model_id': 'music_v1', 'force_instrumental': True}).encode(),
        headers={'xi-api-key': os.environ['ELEVENLABS_API_KEY'], 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=600) as r: open(out, 'wb').write(r.read())
    print('ok', out, os.path.getsize(out))
