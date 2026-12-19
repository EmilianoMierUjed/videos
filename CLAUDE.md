# Estudio de Reels de Consulto

Repo para producir videos publicitarios verticales (Instagram Reels) de **Consulto** (https://consulto.page), el conector de investigación jurídica mexicana para asistentes de IA.
El dueño trabaja casi siempre **desde el celular** en sesiones de Claude Code en la nube: responde en español, corto y claro, y entrega los resultados como archivos (`SendUserFile`), no como rutas.

## Cuando pidan un video
Usa la skill **`consulto-reel`** (flujo completo: guion → voz → render → MP4 al celular).
Pedidos típicos: "haz un reel sobre control difuso", "rehaz el demo con otra voz", "uno para docentes".

## Mapa
- `guiones/*.json`: un guion por video (fuente de verdad; se versiona).
- `tts/generate.py`: voz por escena + tiempos por palabra. Proveedores: `edge` (gratis, pruebas) y `elevenlabs`.
- `remotion/`: plantillas (React/Remotion 4). Composición `Reel` 1080x1920 @30fps; la duración sale de la voz.
- `scripts/reel.sh`: pipeline: `scripts/reel.sh guiones/<slug>.json [--stills] [--sin-voz] [--provider elevenlabs]`.
- `out/`: MP4 y previews (no se versiona).
- `.claude/skills/`: skills oficiales de Remotion (`remotion-*`) y ElevenLabs (`elevenlabs-*`), más `consulto-reel`.

## Reglas
- Cifras, precio y copy **solo** de consulto.page (ver `remotion/src/brand.ts`). Citas jurídicas **solo** del conector Consulto, con registro digital y link oficial.
- Animaciones solo con `useCurrentFrame()`/`interpolate`/`spring`.
- Fuentes locales en `remotion/public/fonts` (el navegador de render no llega a Google Fonts).
- Antes del render largo (~3 min), revisa con `--stills`.
- No subas MP4/audio generados a git.
