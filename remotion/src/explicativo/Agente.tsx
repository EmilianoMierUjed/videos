import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, useEntrada } from "../anim";
import { C } from "../brand";
import { mono, sans } from "../fonts";
import { momentos, useMomento } from "../sync";
import type { Palabra } from "../types";
import { Chip, Estado, Kicker, Lienzo, Tarjeta, Titulo } from "./ui";

const PASOS = [
  { clave: "busca", texto: "Busca jurisprudencia obligatoria", det: "tesis · FTS + jerarquía" },
  { clave: "verifica", texto: "Verifica que siga vigente", det: "grafo · superación" },
  { clave: "baja", texto: "Lee la sentencia de origen", det: "engrose completo" },
  { clave: "votos", texto: "Revisa los votos particulares", det: "votos · disidencias" },
  { clave: "cruza", texto: "Cruza con la Corte Interamericana", det: "corpus iuris" },
  { clave: "arma", texto: "Arma el argumento", det: "con link oficial en cada cita" },
];
const SALIDA = ["Parámetro de regularidad", "Interpretación conforme", "Principio pro persona", "Inaplicación, solo al final"];
const PREGUNTA = "Arma el control difuso para inaplicar este artículo local por contravenir el derecho al libre desarrollo de la personalidad.";

export const Agente: React.FC<{ words: Palabra[]; dur: number }> = ({ words, dur }) => {
  const { fps } = useVideoConfig();
  const f = useCurrentFrame();
  const t = momentos(words, fps, PASOS.map((p) => p.clave), (i) => 120 + i * 40);
  const tPide = useMomento(words, "pides", 60);
  const tComp = useMomento(words, "completo", dur - 60);
  const n = Math.round(interpolate(f, [tPide, tPide + 45], [0, PREGUNTA.length], clamp));
  return (
    <Lienzo style={{ gap: 30 }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Kicker>Un agente de investigación completo</Kicker>
          <Titulo>No hace una búsqueda y ya: investiga como tú</Titulo>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Chip en={10} tono="gris">Litigio</Chip>
          <Chip en={14} tono="gris">Control difuso</Chip>
          <Chip en={18} tono="gris">Docencia e investigación</Chip>
        </div>
      </div>
      <div style={{ display: "flex", gap: 30 }}>
        <Tarjeta en={tPide - 6} style={{ flex: 1.15, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ alignSelf: "flex-end", maxWidth: "92%", background: C.primaryTint, borderRadius: "28px 28px 8px 28px", padding: "18px 24px", fontFamily: sans, fontSize: 27, lineHeight: 1.35, color: C.ink, minHeight: 80 }}>
            {PREGUNTA.slice(0, n)}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {PASOS.map((p, i) => <Paso key={p.clave} paso={p} desde={t[i]} listo={(t[i + 1] ?? tComp) - 2} />)}
          </div>
        </Tarjeta>
        <Tarjeta en={tComp} style={{ flex: 0.85, display: "flex", flexDirection: "column", gap: 16, background: C.primaryDeep, border: "none" }}>
          <div style={{ fontFamily: mono, fontSize: 20, color: C.orchid, letterSpacing: 2, textTransform: "uppercase" }}>Argumento de control difuso</div>
          {SALIDA.map((s, i) => <Salida key={s} i={i} texto={s} en={tComp + 6 + i * 7} />)}
          <div style={{ fontFamily: mono, fontSize: 19, color: "rgba(255,255,255,0.6)", marginTop: "auto" }}>Fuentes vinculantes separadas de las orientadoras</div>
        </Tarjeta>
      </div>
    </Lienzo>
  );
};

const Paso: React.FC<{ paso: (typeof PASOS)[number]; desde: number; listo: number }> = ({ paso, desde, listo }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [desde - 6, desde], [0.35, 1], clamp);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: o }}>
      <Estado desde={desde} listo={listo} size={34} />
      <span style={{ fontFamily: sans, fontWeight: 600, fontSize: 27, color: C.ink }}>{paso.texto}</span>
      <span style={{ marginLeft: "auto", fontFamily: mono, fontSize: 18, color: C.muted }}>{paso.det}</span>
    </div>
  );
};

const Salida: React.FC<{ i: number; texto: string; en: number }> = ({ i, texto, en }) => {
  const p = useEntrada(en, 14);
  return (
    <div style={{ opacity: p, transform: `translateX(${(1 - p) * 30}px)`, display: "flex", alignItems: "center", gap: 16, background: "rgba(255,255,255,0.08)", borderRadius: 16, padding: "14px 18px" }}>
      <span style={{ width: 40, height: 40, borderRadius: 20, background: C.primary, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 800, fontSize: 22 }}>{i + 1}</span>
      <span style={{ fontFamily: sans, fontWeight: 600, fontSize: 28, color: C.white }}>{texto}</span>
    </div>
  );
};
