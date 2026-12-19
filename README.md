# videos: estudio de Reels de Consulto

Fábrica de videos de [consulto.page](https://consulto.page), hecha para operarse desde Claude Code (incluso desde el celular):
- **Reels 9:16** para Instagram (`guiones/demo-consulto.json`)
- **Explicativo 16:9** tipo YouTube para la landing (`guiones/explicativo-consulto.json`), con póster, subtítulos `.vtt` y capítulos

```
tema ──► guion (guiones/*.json) ──► voz + tiempos (tts/generate.py) ──► Remotion ──► out/<slug>.mp4
```

## Uso rápido (pídeselo a Claude)
> "Haz un reel sobre cómo encontrar jurisprudencia obligatoria para un amparo"

o a mano:
```bash
scripts/reel.sh guiones/demo-consulto.json --stills   # voz + preview de cada escena
scripts/reel.sh guiones/demo-consulto.json --sin-voz  # render final -> out/demo-consulto.mp4
```

## Requisitos
Node 22, Python 3, ffmpeg. `scripts/reel.sh` instala lo que falte (`npm ci` en `remotion/`, `pip install edge-tts`).

## Música
`remotion/public/musica/cama-consulto.mp3` es original, generada con `scripts/musica.py` (requiere `numpy` y `scipy`). No tiene derechos de terceros.

## Voces
Ver [`tts/voces.md`](tts/voces.md). Pruebas: edge-tts (gratis). Anuncios pagados: ElevenLabs.

## Licencias
- Remotion: gratis para personas y empresas de hasta 3 personas ([detalles](https://www.remotion.dev/docs/license)).
- Skills de ElevenLabs: MIT. Fuentes Lora/Inter/Roboto Mono: OFL/Apache (en `remotion/public/fonts`).
