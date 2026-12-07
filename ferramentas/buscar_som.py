#!/usr/bin/env python3
"""Busca sons com licenca livre no Freesound (CC0 por padrao).

A chave da API e injetada pelo proxy da sessao; nao fica em arquivo nenhum.

Uso:
    python3 ferramentas/buscar_som.py "horror ambient" [--n 5] [--baixar] [--qualquer-cc]
"""
import argparse
import json
import pathlib
import subprocess
import sys
import urllib.parse

API = "https://freesound.org/apiv2"
UA = "Mozilla/5.0"
LICENCAS = {
    "http://creativecommons.org/publicdomain/zero/1.0/": "CC0",
    "https://creativecommons.org/publicdomain/zero/1.0/": "CC0",
}


def pegar(url: str) -> dict:
    saida = subprocess.run(
        ["curl", "-sL", "--max-time", "40", "-A", UA, url],
        capture_output=True, text=True, check=True,
    ).stdout
    try:
        return json.loads(saida)
    except json.JSONDecodeError:
        sys.exit(f"Resposta inesperada do Freesound: {saida[:200]}")


def buscar(consulta: str, n: int, qualquer_cc: bool) -> list[dict]:
    params = {
        "query": consulta,
        "fields": "id,name,license,duration,username,previews,download",
        "page_size": str(n),
        "sort": "rating_desc",
    }
    if not qualquer_cc:
        params["filter"] = 'license:"Creative Commons 0"'
    dados = pegar(f"{API}/search/text/?{urllib.parse.urlencode(params)}")
    if "results" not in dados:
        sys.exit(f"Erro do Freesound: {dados}")
    return dados["results"]


def baixar(som: dict, destino: pathlib.Path) -> pathlib.Path | None:
    # O preview em alta qualidade dispensa o fluxo de OAuth2 do endpoint /download.
    url = som.get("previews", {}).get("preview-hq-mp3")
    if not url:
        return None
    nome = "".join(c if c.isalnum() or c in "-_" else "_" for c in som["name"])[:60]
    caminho = destino / f"{som['id']}_{nome}.mp3"
    subprocess.run(
        ["curl", "-sL", "--max-time", "90", "-A", UA, url, "-o", str(caminho)],
        check=True,
    )
    return caminho


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("consulta")
    p.add_argument("--n", type=int, default=5)
    p.add_argument("--baixar", action="store_true")
    p.add_argument("--qualquer-cc", action="store_true",
                   help="inclui licencas que exigem credito (CC-BY)")
    p.add_argument("--destino", default="sons")
    args = p.parse_args()

    destino = pathlib.Path(args.destino)
    if args.baixar:
        destino.mkdir(parents=True, exist_ok=True)

    creditos = []
    for som in buscar(args.consulta, args.n, args.qualquer_cc):
        lic = LICENCAS.get(som["license"], som["license"].rstrip("/").split("/")[-2:])
        lic = lic if isinstance(lic, str) else "-".join(lic).upper()
        print(f"#{som['id']:>8}  {som['duration']:>6.1f}s  {lic:<8} {som['name'][:60]}")
        if args.baixar:
            caminho = baixar(som, destino)
            if caminho:
                print(f"           -> {caminho}")
                creditos.append(
                    f"{som['name']} por {som['username']} ({lic}) "
                    f"- https://freesound.org/s/{som['id']}/"
                )

    if creditos:
        arq = destino / "CREDITOS.txt"
        with arq.open("a", encoding="utf-8") as f:
            f.write("\n".join(creditos) + "\n")
        print(f"\nCreditos adicionados em {arq}")


if __name__ == "__main__":
    main()
