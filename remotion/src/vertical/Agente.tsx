import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, useEntrada } from "../anim";
import { C } from "../brand";
import { Estado, Tarjeta } from "../explicativo/ui";
import { mono, sans } from "../fonts";
import { momentos, useMomento } from "../sync";
import type { Palabra } from "../types";
import { Columna, Encabezado } from "./ui";

const PASOS = [
  { clave: "busca", texto: "Busca jurisprudencia obligatoria", det: "tesis" },
  { clave: "verifica", texto: "Verifica que siga vigente", det: "grafo" },
  { clave: "baja", texto: "Lee la sentencia de origen", det: "engrose" },
  { clave: "votos", texto: "Revisa los votos particulares", det: "votos" },
  { clave: "cruza", texto: "Cruza con la Corte IDH", det: "corpus iuris" },
  { clave: "arma", texto: "Arma el argumento", det: "link oficial" },
];
const SALIDA = ["Parámetro de regularidad", "Interpretación conforme", "Principio pro persona", "Inaplicación, al final"];
const PREGUNTA = "Arma el control difuso para inaplicar este artículo local por contravenir el libre desarrollo de la personalidad.";

export const Agente: React.FC<{ words: Palabra[]; dur: number }> = ({ words, dur }) => {
  const { fps } = useVideoConfig();
  const f = useCurrentFrame();
  const t = momentos(words, fps, PASOS.map((p) => p.clave), (i) => 60 + i * 30);
  const tPide = useMomento(words, "pides", 30);
  const tComp = useMomento(words, "completo", dur - 40);
  const n = Math.round(interpolate(f, [tPide, tPide + 40], [0, PREGUNTA.length], clamp));
  return (
    <Columna gap={20}>
      <Encabezado kicker="Un agente de investigación" titulo="No busca y ya: investiga como tú" size={64} />
      <Tarjeta en={tPide - 6} style={{ display: "flex", flexDirection: "column", gap: 16, padding: "22px 26px", marginTop: 4 }}>
        <div style={{ alignSelf: "flex-end", maxWidth: "94%", background: C.primaryTint, borderRadius: "26px 26px 8px 26px", padding: "14px 22px", fontFamily: sans, fontSize: 28, lineHeight: 1.32, color: C.ink, minHeight: 120 }}>
          {PREGUNTA.slice(0, n)}
        </div>
        {PASOS.map((p, i) => <Paso key={p.clave} paso={p} desde={t[i]} listo={(t[i + 1] ?? tComp) - 2} />)}
      </Tarjeta>
      <Tarjeta en={tComp} dist={30} style={{ background: C.primaryDeep, border: "none", padding: "20px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ fontFamily: mono, fontSize: 21, color: C.orchid, letterSpacing: 2, textTransform: "uppercase" }}>Tu argumento de control difuso</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {SALIDA.map((s, i) => <Salida key={s} i={i} texto={s} en={tComp + 4 + i * 4} />)}
        </div>
      </Tarjeta>
    </Columna>
  );
};

const Paso: React.FC<{ paso: (typeof PASOS)[number]; desde: number; listo: number }> = ({ paso, desde, listo }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [desde - 6, desde], [0.35, 1], clamp);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: o }}>
      <Estado desde={desde} listo={listo} size={36} />
      <span style={{ fontFamily: sans, fontWeight: 600, fontSize: 30, color: C.ink }}>{paso.texto}</span>
      <span style={{ marginLeft: "auto", fontFamily: mono, fontSize: 20, color: C.muted }}>{paso.det}</span>
    </div>
  );
};

const Salida: React.FC<{ i: number; texto: string; en: number }> = ({ i, texto, en }) => {
  const p = useEntrada(en, 14);
  return (
    <div style={{ opacity: p, transform: `translateY(${(1 - p) * 16}px)`, display: "flex", alignItems: "center", gap: 12, background: "rgba(255,255,255,0.08)", borderRadius: 16, padding: "12px 14px" }}>
      <span style={{ width: 38, height: 38, borderRadius: 19, background: C.primary, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 800, fontSize: 21, flexShrink: 0 }}>{i + 1}</span>
      <span style={{ fontFamily: sans, fontWeight: 600, fontSize: 25, lineHeight: 1.2, color: C.white }}>{texto}</span>
    </div>
  );
};
