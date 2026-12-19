# Voces

## Gratis (edge-tts, solo para pruebas)
| voz | notas |
|---|---|
| `es-MX-JorgeNeural` | hombre, mexicano, **default** |
| `es-MX-DaliaNeural` | mujer, mexicana |
| `es-US-AlonsoNeural` | hombre, latino neutro |
| `es-US-PalomaNeural` | mujer, latina neutra |
| `en-US-AndrewMultilingualNeural` | hombre, multilingüe (más expresivo; puede sonar con acento) |
| `en-US-AvaMultilingualNeural` | mujer, multilingüe |

Velocidad con `rate` (`"+8%"` en el demo). Muestra suelta:
`python3 tts/generate.py --sample "Hola" --voice es-MX-DaliaNeural --out out/muestra.mp3`

> Uso comercial no claro: no usar en anuncios pagados.

## ElevenLabs (producción)
1. Crear cuenta (plan Starter o superior para uso comercial).
2. En una sesión, pedir a Claude: "conecta ElevenLabs". Claude abre un formulario seguro para guardar la key en el entorno (header `xi-api-key`, host `api.elevenlabs.io`).
3. Elegir una voz mexicana de la Voice Library y poner su `voice_id` en `voz.elevenlabs.voice` del guion.
4. `scripts/reel.sh guiones/<slug>.json --provider elevenlabs`
