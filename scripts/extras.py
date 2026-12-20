#!/usr/bin/env python3
"""Genera, a partir de remotion/public/audio/<slug>/reel.json:
  out/<slug>.vtt           subtítulos WebVTT para el <track> del reproductor
  out/<slug>-capitulos.txt capítulos (formato de YouTube: 0:00 Título)
Uso: python3 scripts/extras.py <slug>
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FPS = 30
PAUSA = 250


def frames(e):
    return max(round((e["durationMs"] + e.get("pausaMs", PAUSA)) / 1000 * FPS), 12)


def ts(ms, vtt=True):
    s, ms = divmod(int(ms), 1000)
    m, s = divmod(s, 60)
    h, m = divmod(m, 60)
    return f"{h:02d}:{m:02d}:{s:02d}.{ms:03d}" if vtt else f"{m}:{s:02d}"


def main(slug):
    reel = json.loads((ROOT / "remotion/public/audio" / slug / "reel.json").read_text())
    cues, caps, inicio = [], [], 0
    for e in reel["escenas"]:
        base = inicio / FPS * 1000
        if e.get("capitulo"):
            caps.append(f"{ts(base, False)} {e['capitulo']}")
        frase = []
        for w in e.get("words", []):
            frase.append(w)
            fin_frase = w["text"][-1:] in ".?!:;," and len(frase) >= 4
            if fin_frase or len(" ".join(x["text"] for x in frase)) > 70 or w is e["words"][-1]:
                cues.append((base + frase[0]["startMs"], base + frase[-1]["endMs"] + 150, " ".join(x["text"] for x in frase)))
                frase = []
        inicio += frames(e)
    out = ROOT / "out"
    out.mkdir(exist_ok=True)
    lines = ["WEBVTT", ""]
    for i, (a, b, txt) in enumerate(cues, 1):
        if i < len(cues):
            b = min(b, cues[i][0])
        lines += [str(i), f"{ts(a)} --> {ts(b)}", txt, ""]
    (out / f"{slug}.vtt").write_text("\n".join(lines))
    if caps:
        (out / f"{slug}-capitulos.txt").write_text("\n".join(caps) + "\n")
    print(f"✔ out/{slug}.vtt ({len(cues)} cues)" + (f", out/{slug}-capitulos.txt ({len(caps)})" if caps else ""))


if __name__ == "__main__":
    main(sys.argv[1])
