#!/usr/bin/env python3
"""Genera la voz en off de un guion, escena por escena, con tiempos por palabra.

Uso:
  python3 tts/generate.py guiones/2026-12-19-demo.json            # proveedor del guion (o edge)
  python3 tts/generate.py guiones/x.json --provider elevenlabs     # fuerza ElevenLabs
  python3 tts/generate.py --sample "Hola" --voice es-MX-JorgeNeural --out out/muestra.mp3

Salida (para cada escena i del guion con campo "voz"):
  remotion/public/audio/<slug>/<i>.mp3   (ElevenLabs: <i>.wav, cortado de una sola toma;
                                          "una_toma": false en voz.elevenlabs = una petición por escena)
  remotion/public/audio/<slug>/<i>.words.json   -> [{"text","startMs","endMs"}]
y un remotion/public/audio/<slug>/timeline.json con duraciones, que lee Remotion.

Proveedores:
  edge        Voces neuronales de Microsoft (gratis, sin key). SOLO para pruebas:
              su uso comercial no esta claro.
  elevenlabs  API de ElevenLabs. La key la inyecta el proxy del entorno en la nube
              (header xi-api-key) o se lee de ELEVENLABS_API_KEY (entorno o .env) en local.
"""
from __future__ import annotations

import argparse
import asyncio
import base64
import json
import os
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

from entorno import cargar_env

cargar_env()

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "remotion" / "public"

DEFAULTS = {
    "edge": {"voice": "es-MX-JorgeNeural", "rate": "+8%", "pitch": "+0Hz"},
    "elevenlabs": {
        # David - Energetic, Deep and Pleasant (es-MX)
        "voice": os.environ.get("ELEVENLABS_VOICE_ID") or "qRUgOhnxGASxirG4fKjv",
        "model": "eleven_multilingual_v2",
    },
}


# ---------------------------------------------------------------- utilidades
def ffprobe_duration_ms(path: Path) -> int:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=nw=1:nk=1", str(path)], text=True)
    return round(float(out.strip()) * 1000)


def para_voz(texto: str) -> str:
    """Texto que se le manda al TTS. Permite marcar pronunciaciones en el guion
    con [escrito|dicho], p. ej. "[SCJN|la Suprema Corte]". Los subtitulos usan
    lo escrito, la voz lo dicho."""
    return re.sub(r"\[([^|\]]+)\|([^\]]+)\]", r"\2", texto)


# Etiquetas de emoción de Eleven v3/v4 ("[serio]", "[en voz baja]"): van a la voz, nunca a pantalla.
ETIQUETA = re.compile(r"\s*\[[^|\]]+\]\s*")


def sin_etiquetas(texto: str) -> str:
    return re.sub(r"\s+", " ", ETIQUETA.sub(" ", texto)).strip()


def para_pantalla(texto: str) -> str:
    return sin_etiquetas(re.sub(r"\[([^|\]]+)\|([^\]]+)\]", r"\1", texto))


MARCA = re.compile(r"\[([^|\]]+)\|([^\]]+)\]")


def _grupos(texto: str) -> list[tuple[list[str], int]]:
    """Parte el texto del guion en grupos (palabras escritas, nº de palabras dichas).
    Una palabra normal es un grupo 1 a 1; una marca [escrito|dicho] (con la
    puntuación pegada) es un grupo M a N. Las etiquetas de emoción no cuentan."""
    marcas: list[tuple[str, str]] = []

    def guarda(m: re.Match) -> str:
        marcas.append((m.group(1), m.group(2)))
        return f"\x00{len(marcas) - 1}\x00"

    protegido = sin_etiquetas(MARCA.sub(guarda, texto))
    poner = lambda tok, k: re.sub(r"\x00(\d+)\x00", lambda m: marcas[int(m.group(1))][k], tok)
    return [(poner(tok, 0).split(), len(poner(tok, 1).split())) for tok in protegido.split()]


def _reparte(escritas: list[str], inicio: float, fin: float) -> list[dict]:
    pesos = [max(len(w), 2) for w in escritas]
    total, res, t = sum(pesos), [], inicio
    for w, p in zip(escritas, pesos):
        d = (fin - inicio) * p / total
        res.append({"text": w, "startMs": round(t), "endMs": round(t + d)})
        t += d
    return res


def reasignar_palabras(words: list[dict], texto: str) -> list[dict]:
    """Pasa los tiempos de las palabras dichas a las escritas (subtítulos).
    Cada marca [escrito|dicho] toma el intervalo de SUS palabras dichas, así un
    [IA|i a] no desfasa el resto de la escena. Si el TTS partió las palabras
    distinto, se reparte proporcionalmente en toda la escena (respaldo)."""
    if not words:
        return []
    grupos = _grupos(texto)
    if sum(n for _, n in grupos) != len(words):
        escritas = [w for g, _ in grupos for w in g]
        return _reparte(escritas, words[0]["startMs"], words[-1]["endMs"])
    res, k = [], 0
    for escritas, n in grupos:
        trozo = words[k:k + n]
        k += n
        if not escritas:
            continue
        if len(escritas) == n:
            res += [dict(w, text=e) for w, e in zip(trozo, escritas)]
        elif trozo:
            res += _reparte(escritas, trozo[0]["startMs"], trozo[-1]["endMs"])
    return res


def cola_cortada(path: Path, ms: int = 40, umbral: float = 0.02) -> float | None:
    """RMS de los últimos `ms` del audio si supera el umbral (voz cortada), si no None."""
    from array import array
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1",
                                   "-ar", "16000", "-f", "s16le", "-"])
    a = array("h", raw)
    cola = a[-16 * ms:] or a
    rms = (sum(x * x for x in cola) / max(len(cola), 1)) ** 0.5 / 32768
    return rms if rms > umbral else None


# ---------------------------------------------------------------- edge-tts
async def _edge(texto: str, out: Path, voice: str, rate: str, pitch: str) -> list[dict]:
    import ssl

    import edge_tts
    import edge_tts.communicate as ec

    # En la nube el trafico pasa por un proxy con su propia CA: edge-tts usa
    # certifi y aiohttp ignora HTTPS_PROXY si no se lo pasamos.
    ca = os.environ.get("SSL_CERT_FILE") or "/root/.ccr/ca-bundle.crt"
    if os.path.exists(ca):
        ec.SSL_CTX = ssl.create_default_context(cafile=ca)
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")

    com = edge_tts.Communicate(texto, voice, rate=rate, pitch=pitch,
                               boundary="WordBoundary", proxy=proxy)
    words: list[dict] = []
    with open(out, "wb") as f:
        async for chunk in com.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 10_000  # 100 ns -> ms
                words.append({
                    "text": chunk["text"],
                    "startMs": round(start),
                    "endMs": round(start + chunk["duration"] / 10_000),
                })
    return words


def tts_edge(texto: str, out: Path, cfg: dict) -> list[dict]:
    return asyncio.run(_edge(texto, out, cfg["voice"], cfg.get("rate", "+0%"), cfg.get("pitch", "+0Hz")))


# ---------------------------------------------------------------- ElevenLabs
def _eleven(texto: str, cfg: dict) -> tuple[bytes, dict]:
    """Una petición with-timestamps: devuelve (mp3, alineación por carácter)."""
    voice = cfg.get("voice")
    if not voice:
        sys.exit("Falta el voice_id de ElevenLabs (campo voz.voice en el guion o ELEVENLABS_VOICE_ID).")
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128"
    model = cfg.get("model", "eleven_multilingual_v2")
    ajustes = {
        "stability": cfg.get("stability", 0.45),
        "similarity_boost": cfg.get("similarity_boost", 0.8),
        "use_speaker_boost": True,
        "speed": cfg.get("speed", 1.05),
    }
    if model == "eleven_multilingual_v2":  # v3/v4 no usan "style": la emoción va en etiquetas
        ajustes["style"] = cfg.get("style", 0.2)
    body = {"text": texto, "model_id": model, "language_code": "es", "voice_settings": ajustes}
    if cfg.get("previous_text"):
        body["previous_text"] = cfg["previous_text"]
    if cfg.get("next_text"):
        body["next_text"] = cfg["next_text"]
    # En la nube el proxy reemplaza esta key por la real guardada en el entorno.
    key = os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")
    req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST", headers={
        "xi-api-key": key, "Content-Type": "application/json", "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r:
        data = json.load(r)
    # "alignment" sigue el texto enviado carácter por carácter (la normalizada
    # puede expandir números y cambiar el conteo de palabras)
    return base64.b64decode(data["audio_base64"]), data.get("alignment") or data["normalized_alignment"]


def tts_elevenlabs(texto: str, out: Path, cfg: dict) -> list[dict]:
    audio, al = _eleven(texto, cfg)
    out.write_bytes(audio)
    return chars_a_palabras(al["characters"],
                            al["character_start_times_seconds"],
                            al["character_end_times_seconds"])


def una_toma_elevenlabs(textos: dict[int, str], dest: Path, cfg: dict, limite: int = 9000) -> dict[int, list[dict]]:
    """Toda la narración en una sola toma (entonación continua, sin colas cortadas
    entre escenas) y luego se corta por escena a la mitad del silencio entre ellas.
    textos: {índice de escena: texto del guion con marcas}. Escribe <i>.wav y
    devuelve las palabras (ya en texto de pantalla) de cada escena."""
    idx = list(textos)
    bloques, actual, largo = [], [], 0  # bloques de escenas completas bajo el límite de la API
    for i in idx:
        n = len(para_voz(textos[i])) + 1
        if actual and largo + n > limite:
            bloques.append(actual)
            actual, largo = [], 0
        actual.append(i)
        largo += n
    if actual:
        bloques.append(actual)

    res: dict[int, list[dict]] = {}
    for b, bloque in enumerate(bloques):
        partes, rangos, pos = [], {}, 0
        for i in bloque:
            t = para_voz(textos[i]).strip()
            rangos[i] = (pos, pos + len(t))
            partes.append(t)
            pos += len(t) + 1
        c = dict(cfg)
        if b > 0:
            c["previous_text"] = " ".join(sin_etiquetas(para_voz(textos[i])) for i in bloques[b - 1])[-500:]
        if b + 1 < len(bloques):
            c["next_text"] = " ".join(sin_etiquetas(para_voz(textos[i])) for i in bloques[b + 1])[:500]
        audio, al = _eleven(" ".join(partes), c)
        toma = dest / f"toma-{b}.mp3"
        toma.write_bytes(audio)
        total = ffprobe_duration_ms(toma) / 1000
        ch, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
        por_escena = {i: chars_a_palabras(ch[a:z], st[a:z], en[a:z]) for i, (a, z) in rangos.items()}
        for k, i in enumerate(bloque):
            w = por_escena[i]
            ini = (por_escena[bloque[k - 1]][-1]["endMs"] + w[0]["startMs"]) / 2000 if k > 0 else 0.0
            fin = (w[-1]["endMs"] + por_escena[bloque[k + 1]][0]["startMs"]) / 2000 if k + 1 < len(bloque) else total
            dur = fin - ini
            # atrim + asetpts: corte exacto y tiempos desde 0, para que los fundidos caigan en el corte
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(toma), "-af",
                            f"atrim=start={ini:.4f}:end={fin:.4f},asetpts=PTS-STARTPTS,"
                            f"afade=t=in:d=0.01,afade=t=out:st={max(dur - 0.012, 0):.4f}:d=0.012",
                            "-ac", "1", "-ar", "44100", "-c:a", "pcm_s16le", str(dest / f"{i}.wav")], check=True)
            rel = [{**x, "startMs": x["startMs"] - round(ini * 1000), "endMs": x["endMs"] - round(ini * 1000)} for x in w]
            res[i] = reasignar_palabras(rel, textos[i])
    return res


def chars_a_palabras(chars, starts, ends) -> list[dict]:
    words, cur, s, e, dentro = [], "", None, None, False
    for c, a, b in zip(chars, starts, ends):
        if c == "[":  # etiqueta de emoción: no es una palabra dicha
            dentro = True
        if dentro:
            dentro = c != "]"
            c = " "
        if c.isspace():
            if cur:
                words.append({"text": cur, "startMs": round(s * 1000), "endMs": round(e * 1000)})
            cur, s = "", None
            continue
        if s is None:
            s = a
        cur += c
        e = b
    if cur:
        words.append({"text": cur, "startMs": round(s * 1000), "endMs": round(e * 1000)})
    return words


PROVIDERS = {"edge": tts_edge, "elevenlabs": tts_elevenlabs}


def sintetiza(provider: str, texto: str, out: Path, cfg: dict) -> list[dict]:
    out.parent.mkdir(parents=True, exist_ok=True)
    voz = para_voz(texto) if provider == "elevenlabs" else sin_etiquetas(para_voz(texto))  # edge leería las etiquetas
    words = PROVIDERS[provider](voz, out, cfg)
    return reasignar_palabras(words, texto)


# ---------------------------------------------------------------- main
def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("guion", nargs="?", help="ruta al guion JSON")
    ap.add_argument("--provider", choices=PROVIDERS)
    ap.add_argument("--voice", help="voz (edge: nombre; elevenlabs: voice_id)")
    ap.add_argument("--sample", help="texto suelto para una muestra de voz")
    ap.add_argument("--out", help="mp3 de salida para --sample")
    a = ap.parse_args()

    if a.sample:
        provider = a.provider or "edge"
        cfg = dict(DEFAULTS[provider])
        if a.voice:
            cfg["voice"] = a.voice
        out = Path(a.out or "out/muestra.mp3")
        words = sintetiza(provider, a.sample, out, cfg)
        print(f"{out}  {ffprobe_duration_ms(out)} ms  {len(words)} palabras")
        return

    if not a.guion:
        ap.error("indica un guion o --sample")
    guion_path = Path(a.guion)
    guion = json.loads(guion_path.read_text())
    slug = guion["slug"]
    voz = guion.get("voz", {})
    provider = a.provider or voz.get("provider", "edge")
    cfg = dict(DEFAULTS[provider])
    # un valor vacío en el guion ("voice": "") no pisa el default
    cfg.update({k: v for k, v in voz.get(provider, {}).items() if v != ""})
    if a.voice:
        cfg["voice"] = a.voice

    dest = PUBLIC / "audio" / slug
    dest.mkdir(parents=True, exist_ok=True)
    escenas = guion["escenas"]
    timeline = []
    textos = {i: e.get("voz", "").strip() for i, e in enumerate(escenas) if e.get("voz", "").strip()}
    una_toma = provider == "elevenlabs" and cfg.get("una_toma", True) and textos
    if una_toma:
        print(f"ElevenLabs en una sola toma ({len(textos)} escenas)")
        palabras = una_toma_elevenlabs(textos, dest, cfg)
    for i, esc in enumerate(escenas):
        texto = textos.get(i, "")
        item = {"index": i, "audio": None, "words": [], "durationMs": int(esc.get("duracionMs", 1500))}
        if texto:
            if una_toma:
                archivo, words = dest / f"{i}.wav", palabras[i]
            else:
                archivo = dest / f"{i}.mp3"
                c = dict(cfg)
                if provider == "elevenlabs":  # da contexto para que la entonacion fluya entre escenas
                    c["previous_text"] = " ".join(sin_etiquetas(para_voz(e.get("voz", ""))) for e in escenas[:i])[-500:]
                    c["next_text"] = " ".join(sin_etiquetas(para_voz(e.get("voz", ""))) for e in escenas[i + 1:])[:500]
                words = sintetiza(provider, texto, archivo, c)
            (dest / f"{i}.words.json").write_text(json.dumps(words, ensure_ascii=False))
            item.update(audio=f"audio/{slug}/{archivo.name}", words=words, durationMs=ffprobe_duration_ms(archivo))
            rms = cola_cortada(archivo)
            if rms:
                print(f"⚠ escena {i}: la voz termina cortada (RMS final {rms:.3f}); regenera o revisa", file=sys.stderr)
        timeline.append(item)
        print(f"escena {i}: {item['durationMs']} ms  {texto[:60]}")

    (dest / "timeline.json").write_text(json.dumps(
        {"slug": slug, "provider": provider, "voice": cfg.get("voice"), "escenas": timeline},
        ensure_ascii=False, indent=1))
    # reel.json = guion + audio + tiempos: es lo que lee la composición de Remotion
    reel = {k: v for k, v in guion.items() if k not in ("escenas", "voz")}
    reel["escenas"] = [
        {**{k: v for k, v in esc.items() if k != "duracionMs"},
         "voz": para_pantalla(esc.get("voz", "")),
         "audio": t["audio"], "words": t["words"], "durationMs": t["durationMs"]}
        for esc, t in zip(escenas, timeline)
    ]
    (dest / "reel.json").write_text(json.dumps(reel, ensure_ascii=False, indent=1))
    total = sum(t["durationMs"] for t in timeline) / 1000
    print(f"OK {provider}/{cfg.get('voice')}  total voz ~{total:.1f}s -> {dest}")


if __name__ == "__main__":
    main()
