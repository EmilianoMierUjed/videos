#!/usr/bin/env python3
"""Busca voces mexicanas en la biblioteca de ElevenLabs y genera muestras para escoger.

Uso:
  python3 tts/voces_elevenlabs.py                 # lista voces es-MX (mx) y hace 6 muestras
  python3 tts/voces_elevenlabs.py --n 10 --genero male
  python3 tts/voces_elevenlabs.py --texto "Otra frase de prueba"
  python3 tts/voces_elevenlabs.py --previews      # plan gratis: baja las muestras oficiales (sin créditos)

Salida: out/muestras-elevenlabs/<n>-<nombre>.mp3 y out/muestras-elevenlabs/voces.json (voice_id de cada una).
La key la inyecta el proxy del entorno (network secret de api.elevenlabs.io, header xi-api-key)
o se lee de ELEVENLABS_API_KEY (entorno o .env) en local. Elegida la voz, pon su voice_id en DEFAULTS de tts/generate.py.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from entorno import cargar_env

cargar_env()

ROOT = Path(__file__).resolve().parent.parent
API = "https://api.elevenlabs.io"
KEY = os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")
TEXTO = ("Ella dejó su carrera para cuidar la casa. Veinte años después, se divorcian. "
         "¿Es justo? Esto llegó hasta la Suprema Corte.")


def pedir(path: str, body: dict | None = None) -> bytes:
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body else None,
                                 headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        if e.code == 401:
            sys.exit("ElevenLabs respondió 401: key ausente o inválida. En local: ELEVENLABS_API_KEY en .env. "
                     "En la nube: Network secrets, host api.elevenlabs.io, header xi-api-key.")
        sys.exit(f"ElevenLabs {e.code}: {e.read()[:300]!r}")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--n", type=int, default=6)
    ap.add_argument("--genero", choices=["male", "female"])
    ap.add_argument("--texto", default=TEXTO)
    ap.add_argument("--previews", action="store_true",
                    help="baja la muestra oficial de cada voz (gratis, sin créditos; sirve en el plan free)")
    a = ap.parse_args()

    q = {"language": "es", "accent": "mexican", "page_size": 50, "sort": "usage_character_count_1y"}
    if a.genero:
        q["gender"] = a.genero
    voces = json.loads(pedir("/v1/shared-voices?" + urllib.parse.urlencode(q))).get("voices", [])
    if not voces:  # algunas cuentas etiquetan el acento distinto: sin filtro de acento
        q.pop("accent")
        voces = [v for v in json.loads(pedir("/v1/shared-voices?" + urllib.parse.urlencode(q))).get("voices", [])
                 if "mex" in (v.get("accent", "") + v.get("description", "")).lower()]
    voces = voces[: a.n]
    dest = ROOT / "out" / "muestras-elevenlabs"
    dest.mkdir(parents=True, exist_ok=True)
    resumen = []
    for i, v in enumerate(voces, 1):
        nombre = re.sub(r"[^a-z0-9]+", "-", v["name"].lower()).strip("-")[:30]
        mp3 = dest / f"{i}-{nombre}.mp3"
        if a.previews:
            if not v.get("preview_url"):
                continue
            with urllib.request.urlopen(v["preview_url"], timeout=60) as r:
                mp3.write_bytes(r.read())
        else:
            mp3.write_bytes(pedir(f"/v1/text-to-speech/{v['voice_id']}?output_format=mp3_44100_128",
                                  {"text": a.texto, "model_id": "eleven_multilingual_v2"}))
        resumen.append({"n": i, "nombre": v["name"], "voice_id": v["voice_id"], "genero": v.get("gender"),
                        "edad": v.get("age"), "acento": v.get("accent"), "descripcion": (v.get("description") or "")[:120],
                        "muestra": str(mp3.relative_to(ROOT))})
        print(f"{i}. {v['name']} ({v.get('gender')}, {v.get('age')}) -> {mp3.name}")
    (dest / "voces.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=1))
    print(f"OK {len(resumen)} muestras en {dest}")


if __name__ == "__main__":
    main()
