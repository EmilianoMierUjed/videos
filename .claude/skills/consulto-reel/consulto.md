# Qué es Consulto (inventario para guiones)

**Regla de oro:** Consulto NO es "un buscador de tesis". Es un **agente de investigación jurídica completo** que vive dentro del asistente de IA que el abogado ya usa: conecta el asistente con 5 bases oficiales y un grafo que las cruza. Siempre véndelo así.

Fuentes: consulto.page (copy oficial) y el propio conector Consulto (bases `jurisprudencias`, `sentencias`, `leyes_federales`, `corpus_iuris`, `grafo`). Antes de usar cifras nuevas, confírmalas ahí.

## Las 5 bases
| base | cifra oficial | qué decir |
|---|---|---|
| Tesis y jurisprudencia SCJN | 311,738 | Con registro digital y link al Semanario; filtros por época, instancia, órgano, circuito |
| Sentencias y engroses SCJN | 105,856 | "El engrose completo, no el extracto"; tesis → sentencia de origen (70,225 vínculos) |
| Leyes federales vigentes | 316 leyes · 55,224 artículos | Artículo por artículo, con transitorios. "Se cita el artículo, no el PDF entero" |
| Corpus iuris internacional | 277,239 | Corte IDH (585 casos, 20 opiniones consultivas), CIDH, comités ONU, OIT, relatorías, UHRI. Cada fuente separada: vinculante vs. orientador |
| Grafo de relaciones | 298,963 relaciones · 472,063 documentos | Las cuatro bases cruzadas |

## El grafo (lo que más diferencia a Consulto)
- **Superación**: 6,683 relaciones; sabe qué criterio dejó sin vigencia a cuál (muchas vienen de la nota de la propia SCJN).
- **Autoridad**: cada tesis marcada obligatoria u orientadora, de forma determinista.
- **Norma**: 141,855 aristas tesis → artículo de ley que interpreta.
- **Votos**: 10,113 votos particulares y concurrentes, 21,173 enlaces a su engrose.
- **Puente de convencionalidad**: tesis ↔ artículos de tratados (CADH, PIDCP…) ↔ casos de la Corte IDH (vista `v_par_convencional_tesis`).
- **Circuitos**: mapea entidad/municipio → circuito → región (p. ej. Nuevo León → Cuarto Circuito; CDMX → Primer Circuito).
- "Ninguna relación la produce un modelo de lenguaje ni un embedding: cada una guarda su método y su confianza, y por eso se puede auditar."

## Qué hace como agente
- Jerarquía: "Pleno, Salas, Plenos Regionales y los Colegiados de tu circuito"; separa lo obligatorio de lo orientador.
- Detecta criterios superados antes de citarlos y lleva al criterio que los sustituyó.
- Baja de la tesis a la sentencia de origen y a los votos disidentes.
- Cruza con el sistema interamericano y la ONU para control de convencionalidad.
- Control difuso en 4 pasos: parámetro de regularidad → interpretación conforme → principio pro persona → inaplicación (solo al final).
- Usos de la web: litigio (fundamentar un concepto de violación), control difuso (pedir la inaplicación de una norma), docencia e investigación (rastrear cómo cambió un criterio).

## Confianza y producto
- Cada cita con link oficial (Semanario, scjn.gob.mx, diputados.gob.mx, oas.org, undocs.org). "Si no está, lo dice."
- Solo lectura, por HTTPS; no toca archivos del usuario. Actualización semanal (corpus internacional: mensual).
- Funciona con Claude (también en el plan gratuito; web, escritorio y móvil), ChatGPT (plan con conectores), Claude Code, Cursor, Codex, opencode y cualquier cliente MCP.
- $300 MXN/mes, un solo plan, consultas ilimitadas. 200 búsquedas gratis sin tarjeta (alcanzan para 25–50 investigaciones; una completa usa 4–8).
- "Consulto no reemplaza tu criterio profesional."

## Ejemplos reales verificados (para mostrar en pantalla)
- Obligatoria vigente: **1a./J. 54/2025 (11a.)**, reg. 2030398: control difuso respecto del texto anterior a la reforma.
- Superada: **1a./J. 23/2018 (10a.)**, reg. 2018074 (amparo contra desechamiento de la CNDH), superada por **P./J. 13/2025 (11a.)**, reg. 2030791 (vigencia_metodo = nota_scjn).
- Grafo + convencionalidad: **II.1o.P. J/7 (10a.)**, reg. 2018429 (Segundo Circuito, obligatoria): interpreta los arts. 17 y 20 de la CPEUM y el 461 del CNPP; invoca CADH 8.2 h) y PIDCP 14.2; invoca los casos Corte IDH Mohamed vs. Argentina y Liakat Ali Alibux vs. Surinam; deriva de CT 311/2017 y AD 50/2018.
