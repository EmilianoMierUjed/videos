import { interpolate, useCurrentFrame } from "remotion";
import { clamp, useEntrada } from "../anim";
import { C } from "../brand";
import { Chip, Tarjeta } from "../explicativo/ui";
import { mono, sans } from "../fonts";
import { useMomento } from "../sync";
import type { Palabra } from "../types";
import { Columna, Encabezado, FlechaV } from "./ui";

// Caso real del grafo: 2018074 superada_por 2030791 (vigencia_metodo = nota_scjn)
export const Superadas: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const f = useCurrentFrame();
  const tA = useMomento(words, "primera", 40);
  const tNota = useMomento(words, "nota", 90);
  const tSello = useMomento(words, "superó", 130);
  const tB = useMomento(words, "veinticinco", 170, 1, -2);
  const sello = useEntrada(tSello, 10);
  return (
    <Columna gap={20}>
      <Encabezado kicker="Detección de criterios superados" titulo="Antes de citarla, revisa si sigue en pie" size={64} />
      <Tarjeta en={tA} style={{ position: "relative", display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <Chip en={tA} tono="gris" size={24}>Jurisprudencia · Primera Sala</Chip>
          <span style={{ fontFamily: mono, fontSize: 22, color: C.muted }}>Reg. 2018074</span>
        </div>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 40, color: C.ink }}>1a./J. 23/2018 (10a.)</div>
        <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 26, lineHeight: 1.35, color: C.ink2, textTransform: "uppercase", opacity: 1 - sello * 0.45 }}>
          Procede el juicio de amparo cuando la Comisión Nacional de Derechos Humanos desecha un recurso de impugnación por improcedente.
        </div>
        <div style={{ fontFamily: mono, fontSize: 22, color: C.muted, opacity: interpolate(f, [tNota, tNota + 10], [0, 1], clamp) }}>Fuente del estado: nota de la SCJN</div>
        <div style={{ position: "absolute", right: 22, bottom: 14, opacity: sello, transform: `rotate(-12deg) scale(${interpolate(sello, [0, 1], [2.2, 1])})`, border: "6px solid #f33939", color: "#f33939", borderRadius: 16, padding: "6px 20px", fontFamily: sans, fontWeight: 900, fontSize: 52, letterSpacing: 4, background: "rgba(255,255,255,0.92)" }}>
          SUPERADA
        </div>
      </Tarjeta>
      <FlechaV en={tB - 8} alto={70} texto="superada por · 2025" />
      <Tarjeta en={tB} style={{ display: "flex", flexDirection: "column", gap: 12, border: `3px solid ${C.primarySoft}` }}>
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <Chip en={tB} tono="morado" size={24}>Jurisprudencia · Pleno</Chip>
          <span style={{ fontFamily: mono, fontSize: 22, color: C.muted }}>Reg. 2030791</span>
        </div>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 40, color: C.primary }}>P./J. 13/2025 (11a.)</div>
        <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 26, lineHeight: 1.35, color: C.ink2, textTransform: "uppercase" }}>
          CNDH. Cuando desecha un medio de impugnación constituye un acto de autoridad para efectos del juicio de amparo.
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <Chip en={tB + 8} tono="verde" size={24}>✓ Obligatoria</Chip>
          <Chip en={tB + 12} tono="morado" size={24}>🔗 sjf2.scjn.gob.mx</Chip>
        </div>
      </Tarjeta>
    </Columna>
  );
};
