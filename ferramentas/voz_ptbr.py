#!/usr/bin/env python3
"""Narração em português do Brasil, grátis e local (Piper; gravações de treino CC0).

Uso:
  python3 ferramentas/voz_ptbr.py roteiro.txt saida/voz.wav [--voz cadu|jeff|faber] [--velocidade 1.0]

Gera voz.wav (48 kHz estéreo), voz.json e voz.srt, no formato que a skill explainer-video lê.
O tempo de cada frase é exato (medido no áudio); não há tempo por palavra.
Na primeira vez baixa a voz (63 MB) do Hugging Face para ~/.cache/skills-video/vozes.
"""
import argparse
import json
import re
import subprocess
import urllib.request
import wave
from pathlib import Path

URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/{v}/medium/pt_BR-{v}-medium.onnx"
PASTA = Path.home() / ".cache/skills-video/vozes"
PAUSA = 0.35  # segundos entre frases


def baixar_voz(nome):
    modelo = PASTA / f"pt_BR-{nome}-medium.onnx"
    PASTA.mkdir(parents=True, exist_ok=True)
    for sufixo in (".json", ""):
        destino = Path(str(modelo) + sufixo)
        if not destino.exists():
            parcial = Path(str(destino) + ".parcial")
            urllib.request.urlretrieve(URL.format(v=nome) + sufixo, parcial)
            parcial.rename(destino)
    return modelo


def tempo_srt(s):
    ms = round(s * 1000)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("roteiro", type=Path)
    p.add_argument("saida", type=Path)
    p.add_argument("--voz", choices=["cadu", "jeff", "faber"], default="cadu")
    p.add_argument("--velocidade", type=float, default=1.0, help="maior que 1 fala mais rápido")
    a = p.parse_args()

    try:
        from piper_tts import PiperVoice, SynthesisConfig
    except ImportError:  # versões antigas do pacote
        from piper import PiperVoice, SynthesisConfig

    texto = a.roteiro.read_text(encoding="utf-8")
    frases = [f.strip() for f in re.split(r"(?<=[.!?…])\s+|\n+", texto) if f.strip()]
    if not frases:
        raise SystemExit("O roteiro está vazio.")

    voz = PiperVoice.load(baixar_voz(a.voz))
    config = SynthesisConfig(length_scale=1 / a.velocidade)
    taxa = voz.config.sample_rate
    audio, falas = bytearray(), []
    for frase in frases:
        inicio = len(audio) / 2 / taxa
        for pedaco in voz.synthesize(frase, syn_config=config):
            audio += pedaco.audio_int16_bytes
        falas.append({"start": round(inicio, 3), "end": round(len(audio) / 2 / taxa, 3), "text": frase})
        audio += b"\0\0" * int(PAUSA * taxa)

    a.saida.parent.mkdir(parents=True, exist_ok=True)
    bruto = a.saida.with_suffix(".bruto.wav")
    with wave.open(str(bruto), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(taxa)
        w.writeframes(bytes(audio))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", bruto, "-ar", "48000", "-ac", "2", a.saida], check=True)
    bruto.unlink()

    duracao = round(len(audio) / 2 / taxa, 3)
    dados = {"engine": "piper", "voice": f"pt_BR-{a.voz}-medium", "duration": duracao, "cues": falas, "words": []}
    a.saida.with_suffix(".json").write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")
    a.saida.with_suffix(".srt").write_text("".join(
        f"{i}\n{tempo_srt(f['start'])} --> {tempo_srt(f['end'])}\n{f['text']}\n\n" for i, f in enumerate(falas, 1)
    ), encoding="utf-8")
    print(f"{a.saida}: {duracao:.1f} s, {len(falas)} frases, voz {a.voz}")


if __name__ == "__main__":
    main()
