---
name: consulto-reel
description: Produce videos de Consulto (consulto.page), de tema a MP4. Reels verticales 9:16 para Instagram y videos explicativos 16:9 tipo YouTube para la landing. Úsala cuando el usuario pida "haz un reel / video / anuncio / explicativo sobre X", cambiar la voz o la música, rehacer un video con ElevenLabs o revisar un guion.
---

# Videos de Consulto: de tema a MP4

> **Antes de escribir cualquier guion lee [`consulto.md`](consulto.md).** Consulto es un agente de investigación jurídica completo (grafo, criterios superados, obligatoriedad por circuito, corpus internacional, sentencias de origen, votos), no "un buscador de tesis". El usuario ya rechazó un video por venderlo de menos.

## Dos formatos
| formato | composición | uso | duración | escenas |
|---|---|---|---|---|
| `"9:16"` (default) | `Reel` 1080x1920 | redes / embudo | 20–35 s | `gancho`, `problema`, `chat`, `cifras`, `texto`, `cta` |
| `"16:9"` | `Explicativo` 1920x1080 | landing, YouTube | 2:30–3:30 | `portada`, `problema`, `quees`, `bases`, `grafo`, `superadas`, `circuito`, `convencional`, `agente`, `verificable`, `empieza` |

En el explicativo cada escena lleva `capitulo` (barra de capítulos y `out/<slug>-capitulos.txt`). El contenido visual de cada escena vive en `remotion/src/explicativo/*.tsx` y sus animaciones se sincronizan con la voz por palabra clave (`useMomento`/`momentos` de `remotion/src/sync.ts`). Si cambias el texto de la voz, revisa que esas palabras clave sigan apareciendo. Modelo: `guiones/explicativo-consulto.json`. El render del explicativo genera también `-poster.png`, `.vtt` y `-capitulos.txt`.

Música: `"musica": {"src": "musica/cama-consulto.mp3", "volumen": 0.09}` en el guion. Es original, generada con `scripts/musica.py --seg <duración>`, así que no tiene derechos de terceros.

Pipeline: **guion JSON → voz (edge-tts o ElevenLabs) con tiempos por palabra → Remotion → ffmpeg → MP4 enviado al celular**.
El usuario casi siempre trabaja **desde el celular**: no hay Studio ni navegador. Muéstrale avances con imágenes y archivos (SendUserFile).

## 1. Entender el pedido (sin interrogatorio)
Saca del mensaje: tema jurídico, público (litigantes, docentes, estudiantes, despachos) y ángulo. Si falta algo, decide tú y dilo en una línea.
Duración objetivo: **20–35 s** (máx. 60 s). Entre 4 y 6 escenas.

## 2. Investigar con el conector Consulto (si el reel cita algo)
Si el video muestra una tesis, ley o sentencia, **sácala del conector Consulto** (`mcp__Consulto__run_sql`):
- tesis: base `jurisprudencias`, FTS en `tesis_fts` (`rubro:(...)`), columnas `id_tesis` (= registro digital), `rubro`, `tipo_tesis`, `tesis_codigo`.
- **Antes de decir "obligatoria"**: consulta `grafo.v_autoridad_criterio` (`caracter`, `vigencia`).
- Link oficial: `https://sjf2.scjn.gob.mx/detalle/tesis/<id_tesis>`.
Nunca inventes registros, rubros ni cifras.

## 3. Escribir el guion → `guiones/<slug>.json`
Copia la forma de `guiones/demo-consulto.json`. Estructura recomendada:
1. `gancho` (≤ 2 s de voz, una pregunta o dolor concreto del abogado)
2. `problema` o `texto` (el costo de hacerlo como hoy)
3. `chat` (la demo: pregunta natural → respuesta con cita verificable)
4. `cifras` o `texto` (prueba/respaldo)
5. `cta` (siempre al final: "Pruébalo gratis en consulto.page")

Tipos de escena y campos (ver `remotion/src/types.ts`):
| tipo | campos |
|---|---|
| `gancho` | `kicker?`, `titulo`, `resaltar?: string[]` |
| `problema` | `titulo`, `items: string[]` (máx. 4) |
| `chat` | `pregunta`, `respuesta`, `citas?: [{tipo, rubro, registro?, fuente?, url?}]` (máx. 2) |
| `cifras` | `titulo?`, `cifras: [{valor, sufijo?, etiqueta}]` (máx. 4) |
| `texto` | `kicker?`, `titulo`, `subtitulo?`, `resaltar?` |
| `cta` | `titulo`, `subtitulo?`, `boton?` (default `consulto.page`) |
| `comparacion` | `pregunta`, `web: {etiqueta?, respuesta, cita?, alerta?, sello?}`, `consulto: {etiqueta?, respuesta, cita?}`, `claves?` |
| `quees` `bases` `grafo` `superadas` `circuito` `convencional` `agente` `empieza` | sin campos: contenido fijo en `remotion/src/vertical/` (versión vertical del explicativo). La `voz` debe decir sus palabras clave (ver `guiones/consulto-en-90.json`), o la animación cae a su tiempo de respaldo |
Comunes: `voz` (texto hablado), `subtitulos?` (default: sí, salvo gancho y cta), `pausaMs?` (default 250; usa ~1400 en el cta), `duracionMs?` (escenas sin voz).

**Pronunciación**: `[escrito|dicho]` en `voz`, p. ej. `[SCJN|Suprema Corte]`, `[consulto.page|consulto punto page]`. Los subtítulos muestran lo escrito.

**Tono** (el de la web): profesional, sobrio, de colega experto; directo, sin exageraciones ni emojis. Español de México, tuteo. Frases cortas que se digan bien en voz alta. Pasa la voz por la skill `humanizer` si suena a IA.
**Cifras oficiales** (inventario completo en `consulto.md`; en código `remotion/src/brand.ts` → `DATOS`): 311,738 tesis; 105,856 sentencias; 277,239 docs internacionales; 316 leyes / 55,224 artículos; $300 MXN/mes; 200 búsquedas gratis sin tarjeta. No prometas lo que la web no dice; "Consulto no reemplaza tu criterio profesional".

## 4. Producir
```bash
scripts/reel.sh guiones/<slug>.json --stills   # voz + 1 frame por escena -> out/<slug>-stills.jpg
scripts/reel.sh guiones/<slug>.json --sin-voz  # render final (reusa la voz) -> out/<slug>.mp4  (Reel ~3 min; explicativo ~15-20 min: córrelo en background)
```
- Mira `out/<slug>-stills.jpg` con Read antes del render final y corrige lo que se vea mal. Si el usuario está pendiente, mándale la imagen.
- Voz: `--provider elevenlabs` (ver abajo) o cambia `voz.edge.voice` en el guion.

## 5. Revisar (checklist antes de entregar)
- [ ] Texto clave dentro de zonas seguras (arriba 220 px, abajo 380 px, lados 80 px); nada cortado.
- [ ] Subtítulos sincronizados y sin palabras raras (revisa el `.words.json` si dudas).
- [ ] Cifras y citas idénticas a la fuente; link oficial correcto.
- [ ] Duración ≤ 60 s; `ffprobe`: 1080x1920, 30 fps, h264 + aac; volumen ≈ -14 LUFS.
- [ ] Cuadrícula de frames: `ffmpeg -i out/<slug>.mp4 -vf "fps=1/2.5,scale=270:-1,tile=7x2" -frames:v 1 out/<slug>-grid.png` y léela.

## 6. Entregar
- `SendUserFile` con `out/<slug>.mp4` (display `render`). Agrega en tu respuesta el texto sugerido para la publicación (copy + hashtags como #abogados #derechomx #litigio #SCJN).
- Commit del guion (`guiones/`) y de cambios de plantillas; **no** de `out/` ni de `remotion/public/audio/`. Push a la rama de trabajo.

## ElevenLabs
- Si no hay key en el entorno: pide la credencial con `request_credential` (host `api.elevenlabs.io`, header `xi-api-key`). Nunca la pidas por chat.
- Voz: `voz.elevenlabs.voice` en el guion (voice_id) o `ELEVENLABS_VOICE_ID`. Modelo `eleven_multilingual_v2` (prueba `eleven_v3` si soporta `with-timestamps`).
- Detalles de la API: skill `elevenlabs-text-to-speech`. Música y efectos: `elevenlabs-music`, `elevenlabs-sound-effects`.
- Licencia: edge-tts sirve para pruebas; **los anuncios pagados van con ElevenLabs** en un plan de pago.

## Cambiar el diseño
Plantillas en `remotion/src/escenas/*`, marca en `remotion/src/brand.ts`, subtítulos en `remotion/src/components/Subtitulos.tsx`. Sigue `remotion-best-practices` (animar solo con `useCurrentFrame`/`interpolate`/`spring`, nada de CSS transitions). Después de cambiar algo, verifica con `--stills`.
