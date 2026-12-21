---
name: historia-reel
description: Reels de "historias de la Corte" en papel recortado (9:16) para Instagram. Una sentencia o jurisprudencia contada como cuento (el caso, el conflicto, qué decidió la Corte y por qué, en qué tesis acabó) con muñequitos de papel, voz y subtítulos. Úsala cuando pidan "haz la historia de X", "video de la sentencia de X", "la jurisprudencia de la semana", "un reel de una sentencia histórica".
---

# Historias de la Corte (papel recortado)

Cada video es **solo un guion JSON**. La plantilla (`remotion/src/historia/`) ya hace la animación.
**No leas ni edites código de `remotion/`** salvo que de verdad falte un elemento. Para ahorrar tokens: no leas `consulto.md`, el README ni otros guiones; aquí está todo lo necesario.

## Flujo (una sesión nueva por video)
1. **Investiga** con el conector Consulto (abajo). Pocas consultas, columnas concretas, `LIMIT 5`.
2. **Escribe** `guiones/historia-<tema>.json` (formato abajo). Entre 45 y 70 s de voz, de 9 a 14 escenas.
3. **Revisa**: `scripts/reel.sh guiones/historia-<tema>.json --stills`, luego lee `out/<slug>-stills.jpg`. Corrige como máximo una vez.
4. **Renderiza**: `scripts/reel.sh guiones/historia-<tema>.json --sin-voz` (≈1 min de máquina por cada 10 s de video). Córrelo en background y avisa.
5. **Entrega** con SendUserFile: `out/<slug>.mp4` (render) y, en el mismo mensaje del chat, la **descripción lista para copiar**. Commit del guion y push. No subas el MP4.

## 1. Investigar (conector Consulto, solo lectura)
Todo dato jurídico sale de aquí, **nunca de memoria**: registro, rubro, órgano, votación, fechas.
- Tesis: base `jurisprudencias`. Búsqueda con `tesis_fts MATCH 'rubro:(pension compensatoria)'`. Columnas: `id_tesis` (= registro digital), `rubro`, `tipo_tesis`, `tesis_codigo`. Link: `https://sjf2.scjn.gob.mx/detalle/tesis/<id_tesis>`.
- Antes de decir **"obligatoria"** o **"vigente"**: base `grafo`, vista `v_autoridad_criterio` (`caracter`, `ambito`, `vigencia`, `superada_por`). Si no hay evidencia de superación, di "sin evidencia de que se haya superado", no "vigente".
- Sentencia de origen: base `sentencias`.
  - `v_expediente_origen` WHERE `id_tesis=?` da asunto, fecha, ponente, votación y `engrose_url_docx`.
  - `sentencias` (`tema`, `resolucion`, `votacion`, `ministro_ponente`, `url_docx`); texto con `substr(texto_completo, …)` o `sentencias_fts`.
  - Votos disidentes: `voto_sentencia_link` → `votos` (`clasificacion`, `ponente`, `rubro`).
- Si una consulta falla, usa `describe_schema` de esa base una sola vez.
- Los nombres de las partes casi nunca son públicos: usa "ella", "él", "un trabajador", "una madre". **No inventes detalles del caso**: la historia puede simplificar, no fabricar. Si algo es ilustrativo, que la voz lo diga ("imagina que…").

## 2. Arco de la historia (lo que funciona en Instagram)
1. **Gancho** (≤3 s): situación concreta y con conflicto. Nada de "Hoy les hablaré de…".
2. **Contexto**: quién es quién (2–3 escenas).
3. **El choque**: qué pidió cada uno, por qué es difícil.
4. **Llega a la Corte** (corte + mazo).
5. **Qué decidió y POR QUÉ**: la razón, en palabras de la calle (1–3 escenas, balanza o cartel).
6. **La tesis que nació** (escena `tesis`), con su registro.
7. **Cierre** (escena `cierre`), según la rotación de abajo.

Voz: frases cortas, español de México, tuteo, como quien cuenta un chisme bien contado pero sin exagerar. Cada escena es 1 frase (3 a 6 s). Escribe "Suprema Corte" completo (la voz lee mal "SCJN"). Pronunciaciones: `[escrito|dicho]`.

**Contarlo como historia** (preferencia del dueño): desde quien vivió el caso, con pocos datos por escena, pausas (`pausaMs` 500 a 900) y la ley hasta el final.
- Caso **anónimo**: se puede narrar en primera persona, con `"aviso": "Narración basada en la sentencia"` en la raíz y una voz acorde (mujer: Ana María, `m7yTemJqdIqrcNleANfX`). No inventes hechos ni emociones.
- Persona **con nombre**: tercera persona cercana (David) y solo frases textuales con fuente. Nunca "yo, Fulana".
- Caso largo: 2 partes solo si hay un corte natural; la 2 abre con una línea de resumen.

## 3. Cierre: rotación (no todos iguales)
Lleva la cuenta con `git log --oneline -- guiones/historia-*` y alterna:
- **Comenta**, 6 de cada 10: una pregunta que divida opiniones y sea de ESTE caso ("¿Tú le habrías dado la razón?"). Es la que más alcance trae. `modo: "comenta"`.
- **Comparte o guarda**, 2 de cada 10: "Mándaselo a quien está pasando por esto". `modo: "comparte"`.
- **Consulto**, 2 de cada 10: "Esta historia la investigamos con Consulto". Es suave, nunca venta dura. `modo: "consulto"`.
- `modo: "sigue"`: ocasional, para una serie ("Sigue para la parte 2").
La **descripción siempre** lleva la fuente oficial, y en todos los videos cierra con "Investigado con Consulto · link en bio". Eso no le quita alcance al video y sí trae clics.

## 4. Formato del guion
```json
{
  "slug": "historia-pension-compensatoria",
  "formato": "historia",
  "voz": { "provider": "elevenlabs" },
  "descripcion": "texto para Instagram (ver plantilla abajo)",
  "escenas": [
    { "tipo": "escena", "voz": "Ella dejó su carrera para cuidar la casa.",
      "elementos": [
        { "e": "casa", "lugar": "centro", "x": 640 },
        { "e": "persona", "genero": "ella", "lugar": "izq", "x": 190, "entra": "ella" },
        { "e": "diploma", "lugar": "arriba-izq", "entra": "carrera", "sale": "cuidar", "texto": "Título" } ] },
    { "tipo": "tesis", "voz": "De ahí nació esta jurisprudencia…", "organo": "Primera Sala",
      "clave": "1a./J. 54/2025 (11a.)", "rubro": "rubro recortado a ~25 palabras", "registro": "2030398",
      "sello": "JURISPRUDENCIA", "entra": "jurisprudencia" },
    { "tipo": "cierre", "modo": "comenta", "texto": "¿Tú cómo lo habrías resuelto?",
      "voz": "¿Tú cómo lo habrías resuelto? Te leo en comentarios.", "pausaMs": 900 }
  ]
}
```
Ejemplo completo y probado: `guiones/historia-ejemplo.json` (léelo solo si dudas).

**Tono** (raíz del guion): `"tono": "noche"` para temas duros (violencia, muerte); sin él, el papel claro de siempre. Música opcional: `"musica": { "src": "musica/cama-consulto.mp3", "volumen": 0.07 }`.

**Escena `escena`**: `elementos` (máximo 4–5), `partir` (palabra en que todo lo del suelo se parte en dos, p. ej. un divorcio), `sacudir` (palabra), `suelo: false` para quitar el pasto.
**Escena `tesis`**: `organo`, `clave`, `rubro` (≤25 palabras, recortado del rubro real), `registro`, `sello` ("JURISPRUDENCIA" / "TESIS AISLADA" / "PRECEDENTE"), `entra` (palabra en que cae el sello).
**Escena `cierre`**: `modo`, `texto` (la pregunta o frase, ≤8 palabras).

**Elementos** (`e`). Todos aceptan:
- `lugar`: `izq`, `centro`, `der` (en el suelo) o `arriba`, `arriba-izq`, `arriba-der`;
- `x`: centro en px de 0 a 1080, para afinar;
- `entra`, `sale` (sale volando), `parte` (se parte en dos): reciben una palabra de la voz, sin acentos; usa `"ella#2"` para la segunda vez que aparece;
- `escala`: tamaño (1 = normal; la protagonista se ve bien entre 1.35 y 1.5);
- `ya: true`: ya estaba en la escena anterior, así que no hace animación de entrada.

| e | campos propios | para qué |
|---|---|---|
| `persona` | `genero` (`ella`/`el`/`nina`/`nino`), `ropa` y `pelo` (colores), `etiqueta` | las partes, jueces, hijos |
| `casa` | | hogar, patrimonio |
| `billetes` | `n`, `hasta` (palabra en que termina de apilarse) | dinero, salario, pensión |
| `cero` | `texto` (default "$0") | lo que no le tocó |
| `corte` | `golpe` (palabra en que cae el mazo) | la Suprema Corte decide |
| `balanza` | `inclina` (`izq`/`der`), `en` (palabra) | ponderar, la decisión |
| `calendario` | `numero`, `texto` ("años"), `hasta` | tiempo que pasó |
| `documento` | `texto` (título), `lineas`, `lineasEn` (palabra en que aparece cada línea), `sello` (texto rojo) y `sella` (palabra en que cae). Solo en `arriba*`: en el suelo lo tapan los subtítulos | demanda, contrato, ley |
| `retrato` | `texto` (nombre), `genero`, `ropa`, `pelo` | recordar a una persona |
| `cartel` | `texto` (≤6 palabras), `color` | la idea clave en grande |
| `puerta` | `letrero`, `abre` (palabra en que se abre), `color` | prohibiciones, libertad |
| `signo` | `texto` ("?" o "!") | la duda, el giro |
| `corazon` | `color`, `parte` | matrimonio, familia |
| `diploma` | `texto` | carrera, estudios |

Composición: lo de arriba va entre y=290 y y=700. El suelo está en y=1250. Los subtítulos van solos abajo, no les pongas nada encima. En `izq` y `der` caben una persona más un objeto chico. Si repites a un personaje en escenas seguidas, usa `ya: true` y la misma `x`.

## 5. Descripción (plantilla)
```
<Gancho en una línea>

<3–5 líneas: qué pasó, qué decidió la Corte y por qué, en simple.>

📌 <Tipo> <clave> · <órgano> · Registro digital <id>
🔗 https://sjf2.scjn.gob.mx/detalle/tesis/<id>

<Pregunta para comentar>
Investigado con Consulto · link en bio

#derecho #abogados #scjn #<tema> #<rama> #estudiantesdederecho
```

## Voz (ElevenLabs)
Para publicar se usa **ElevenLabs**: `"voz": { "provider": "elevenlabs" }` en el guion. La voz por defecto es el `voice_id` que está en `DEFAULTS` de `tts/generate.py`.
- La key vive en el entorno "Videos" como network secret (host `api.elevenlabs.io`, header `xi-api-key`). El proxy la inyecta. En local se lee de `.env` (`ELEVENLABS_API_KEY`). En ambos casos **nunca** se pide por chat.
- Si sale 401, falta la key: dile al usuario que la agregue en el menú del entorno → Edit → Network secrets.
- Si `DEFAULTS["elevenlabs"]["voice"]` está vacío, todavía no se ha escogido voz. Corre `python3 tts/voces_elevenlabs.py`, manda las muestras (`out/muestras-elevenlabs/*.mp3`) y guarda el `voice_id` elegido en `DEFAULTS`. Haz commit.
- En el plan **gratis** ElevenLabs responde 402 con las voces de la biblioteca: con `--previews` bajas las muestras oficiales sin gastar créditos, pero para generar hay que pagar (Starter o más).
- `edge` (Jorge, gratis) solo sirve para probar rápido: su uso comercial no está claro.

## Voz elegida para historias con nombre (dic 2026, caso Teresa)
- Modelo **`eleven_v4`** (el "C", el más expresivo), voz **David** (`qRUgOhnxGASxirG4fKjv`), stability 0.5, semilla 7.
- Emoción con etiquetas **en inglés** entre corchetes (`[serious, low voice]`, `[softly]`, `[flat, hard]`); pausas con "…". v4 no acepta `style` ni SSML `<break>`.
- `tts/generate.py` quita las etiquetas de subtítulos y tiempos. En el laboratorio, `scripts/voz` hace lo mismo.
- Desde la serie de Teresa, las historias se arman como video del **laboratorio** (`laboratorio-videos/`, HyperFrames: mundo en canvas, tipografía de marca y subtítulos del lab), no con la plantilla de papel. Ejemplo: `laboratorio-videos/proyectos/2026-12-20-teresa-1/fuente/` (`construir.py` arma las dos partes).
