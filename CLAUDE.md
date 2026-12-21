# Estudio de Reels de Consulto

Repo para producir videos de **Consulto**: Reels verticales (Instagram) y videos explicativos 16:9 para la landing, (https://consulto.page), el conector de investigación jurídica mexicana para asistentes de IA.
El dueño trabaja casi siempre **desde el celular** en sesiones de Claude Code en la nube: responde en español, corto y claro, y entrega los resultados como archivos (`SendUserFile`), no como rutas.

## Cuando pidan un video
- **Historia de una sentencia o jurisprudencia** (serie de Instagram, papel recortado): skill **`historia-reel`**. Solo se escribe el guion JSON; no toques `remotion/`.
- **Anuncio o explicativo de Consulto**: skill **`consulto-reel`** (guion → voz → render → MP4 al celular).
**Consulto no es "un buscador de tesis"**: es un agente de investigación jurídica completo. Lee `.claude/skills/consulto-reel/consulto.md` antes de un guion que hable de Consulto (no hace falta para las historias).
Pedidos típicos: "haz la historia de la pensión compensatoria", "la jurisprudencia de la semana", "haz un reel sobre control difuso".

## Mapa
- `guiones/*.json`: un guion por video (fuente de verdad; se versiona).
- `tts/generate.py`: voz por escena + tiempos por palabra. Proveedores: `edge` (gratis, pruebas) y `elevenlabs`.
- `remotion/`: plantillas (React/Remotion 4). Composiciones `Reel` y `Historia` (1080x1920) y `Explicativo` (1920x1080), 30 fps; la duración sale de la voz. `Estilo*`: pruebas de looks.
- `scripts/musica.py`: música original generada por código. `scripts/extras.py`: `.vtt` y capítulos.
- `scripts/reel.sh`: pipeline: `scripts/reel.sh guiones/<slug>.json [--stills] [--sin-voz] [--provider elevenlabs]`.
- `out/`: MP4 y previews (no se versiona).
- `.claude/skills/`: skills oficiales de Remotion (`remotion-*`) y ElevenLabs (`elevenlabs-*`), más `consulto-reel`.

## Reglas
- **Estilo fijo de las historias**: papel recortado (formato `historia`) con la voz de David (en primera persona, una voz acorde a quien narra). Temas duros (violencia, muerte): mismo estilo con `"tono": "noche"`. No inventes otro look sin que lo pidan.
- Cifras, precio y copy **solo** de consulto.page (ver `remotion/src/brand.ts`). Citas jurídicas **solo** del conector Consulto, con registro digital y link oficial.
- Animaciones solo con `useCurrentFrame()`/`interpolate`/`spring`.
- Fuentes locales en `remotion/public/fonts` (el navegador de render no llega a Google Fonts).
- Antes del render largo (~3 min), revisa con `--stills`.
- No subas MP4/audio generados a git.
