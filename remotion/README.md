# Plantillas Remotion de Consulto

- `src/Reel.tsx`: composición `Reel` (lee `public/audio/<slug>/reel.json`, que genera `tts/generate.py`).
- `src/escenas/`: Gancho, Problema, Chat, Cifras, Texto, Cta.
- `src/brand.ts`: colores, cifras oficiales y zonas seguras de Reels.

```bash
npx remotion still Reel --props='{"slug":"demo-consulto"}' --frame=60 ../out/f.png
npx remotion render Reel ../out/demo.mp4 --props='{"slug":"demo-consulto"}'
npm run dev   # Studio (solo en computadora)
```
