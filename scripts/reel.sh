#!/usr/bin/env bash
# Produce un Reel completo a partir de un guion.
#   scripts/reel.sh guiones/<slug>.json [--provider edge|elevenlabs] [--sin-voz] [--stills]
# Salida: out/<slug>.mp4 (1080x1920, H.264 + AAC, audio normalizado a -14 LUFS para Instagram)
set -euo pipefail
cd "$(dirname "$0")/.."

GUION="${1:?uso: scripts/reel.sh guiones/<slug>.json [--provider X] [--sin-voz] [--stills]}"; shift
PROVIDER=""; SIN_VOZ=0; STILLS=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    --provider) PROVIDER="--provider $2"; shift 2 ;;
    --sin-voz) SIN_VOZ=1; shift ;;
    --stills) STILLS=1; shift ;;
    *) echo "opción desconocida: $1" >&2; exit 1 ;;
  esac
done
SLUG=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['slug'])" "$GUION")
FORMATO=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1])).get('formato','9:16'))" "$GUION")
case "$FORMATO" in
  16:9) COMP=Explicativo ;;
  historia) COMP=Historia ;;   # historias de sentencias en papel recortado
  *) COMP=Reel ;;
esac
mkdir -p out

[[ -d remotion/node_modules ]] || (cd remotion && npm ci --no-audit --no-fund)
python3 -c "import edge_tts" 2>/dev/null || pip install -q edge-tts 2>/dev/null \
  || echo "aviso: sin edge-tts; solo funcionará --provider elevenlabs" >&2

if [[ $SIN_VOZ -eq 0 ]]; then
  echo "▶ Voz ($SLUG)"; python3 tts/generate.py "$GUION" $PROVIDER
fi

PROPS="{\"slug\":\"$SLUG\"}"
cd remotion
if [[ $STILLS -eq 1 ]]; then
  # Un frame por escena en una sola imagen, para revisar rápido desde el celular
  echo "▶ Stills"
  node ../scripts/stills.mjs "$COMP" "$SLUG" "../out/$SLUG-stills.jpg" 2>&1 | grep -v -i -E "memory|docker|cgroup|meminfo"
  echo "✔ out/$SLUG-stills.jpg"
  exit 0
fi

echo "▶ Render"
npx remotion render "$COMP" "../out/$SLUG.raw.mp4" --props="$PROPS" --codec=h264 --crf=18 --log=error 2>&1 | grep -v -i -E "memory|docker|cgroup|meminfo" || true
cd ..
echo "▶ Audio a -14 LUFS"
ffmpeg -loglevel error -y -i "out/$SLUG.raw.mp4" -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11" \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart "out/$SLUG.mp4"
rm -f "out/$SLUG.raw.mp4"
if [[ $COMP == Explicativo ]]; then
  echo "▶ Póster, subtítulos y capítulos"
  (cd remotion && npx remotion still Explicativo --props="$PROPS" --frame=150 "../out/$SLUG-poster.png" --log=error)
  python3 scripts/extras.py "$SLUG"
fi
# Descripción para Instagram (campo "descripcion" del guion)
python3 - "$GUION" "out/$SLUG-descripcion.txt" <<'PY'
import json, sys
d = json.load(open(sys.argv[1])).get("descripcion")
if d:
    open(sys.argv[2], "w").write(d.strip() + "\n")
    print(f"✔ {sys.argv[2]}")
PY
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration,size -of compact "out/$SLUG.mp4"
echo "✔ out/$SLUG.mp4"
