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
if [[ "$FORMATO" == "16:9" ]]; then COMP=Explicativo; ALTO_STILLS=540; else COMP=Reel; ALTO_STILLS=960; fi
mkdir -p out

[[ -d remotion/node_modules ]] || (cd remotion && npm ci --no-audit --no-fund)
python3 -c "import edge_tts" 2>/dev/null || pip install -q edge-tts

if [[ $SIN_VOZ -eq 0 ]]; then
  echo "▶ Voz ($SLUG)"; python3 tts/generate.py "$GUION" $PROVIDER
fi

PROPS="{\"slug\":\"$SLUG\"}"
cd remotion
if [[ $STILLS -eq 1 ]]; then
  # Un frame a mitad de cada escena, para revisar rápido desde el celular
  echo "▶ Stills"
  FRAMES=$(node -e '
    const r=require("./public/audio/'"$SLUG"'/reel.json");let f=0;const o=[];
    for(const e of r.escenas){const d=Math.max(Math.round((e.durationMs+(e.pausaMs??250))/1000*30),12);o.push(f+Math.round(d*0.7));f+=d;}
    console.log(o.join(" "))')
  i=0; LIST=()
  for fr in $FRAMES; do
    npx remotion still "$COMP" --props="$PROPS" --frame="$fr" "../out/$SLUG-still-$i.png" --log=error
    LIST+=("../out/$SLUG-still-$i.png"); i=$((i+1))
  done
  INPUTS=(); for f in "${LIST[@]}"; do INPUTS+=(-i "$f"); done
  ffmpeg -loglevel error -y "${INPUTS[@]}" -filter_complex "$( [[ $COMP == Explicativo ]] && echo "xstack=inputs=${#LIST[@]}:layout=$(python3 -c "n=${#LIST[@]};print('|'.join(f'{(i%3)*1920}_{(i//3)*1080}' for i in range(n)))"):fill=white,scale=-2:$((ALTO_STILLS*((${#LIST[@]}+2)/3)))" || echo "hstack=inputs=${#LIST[@]},scale=-2:$ALTO_STILLS")" "../out/$SLUG-stills.jpg"
  rm -f "../out/$SLUG"-still-*.png
  echo "✔ out/$SLUG-stills.jpg"
  exit 0
fi

echo "▶ Render"
npx remotion render "$COMP" "../out/$SLUG.raw.mp4" --props="$PROPS" --codec=h264 --crf=18 --log=error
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
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration,size -of compact "out/$SLUG.mp4"
echo "✔ out/$SLUG.mp4"
