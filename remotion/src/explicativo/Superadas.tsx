import { interpolate, useCurrentFrame } from "remotion";
import { clamp, useEntrada } from "../anim";
import { C } from "../brand";
import { mono, sans } from "../fonts";
import { useMomento } from "../sync";
import type { Palabra } from "../types";
import { Chip, Kicker, Lienzo, Tarjeta, Titulo } from "./ui";

// Caso real del grafo: 2018074 superada_por 2030791 (vigencia_metodo = nota_scjn)
export const Superadas: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const f = useCurrentFrame();
  const tA = useMomento(words, "primera", 120);
  const tSello = useMomento(words, "superó", 260);
  const tNota = useMomento(words, "nota", 230);
  const tB = useMomento(words, "veinticinco", 330, 1, -6);
  const sello = useEntrada(tSello, 10);
  const flecha = interpolate(f, [tB - 6, tB + 10], [0, 1], clamp);
  return (
    <Lienzo style={{ gap: 40 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Kicker>Detección de criterios superados</Kicker>
        <Titulo>Antes de citarte una tesis, revisa si sigue en pie</Titulo>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <Tarjeta en={tA} style={{ width: 700, position: "relative", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Chip en={tA} tono="gris">Jurisprudencia · Primera Sala</Chip>
            <span style={{ fontFamily: mono, fontSize: 20, color: C.muted }}>Registro 2018074</span>
          </div>
          <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 36, color: C.ink }}>1a./J. 23/2018 (10a.)</div>
          <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 24, lineHeight: 1.35, color: C.ink2, textTransform: "uppercase", opacity: 1 - sello * 0.45 }}>
            Procede el juicio de amparo cuando la Comisión Nacional de Derechos Humanos desecha un recurso de impugnación por improcedente.
          </div>
          <div style={{ fontFamily: mono, fontSize: 20, color: C.muted, opacity: interpolate(f, [tNota, tNota + 10], [0, 1], clamp) }}>
            Fuente del estado: nota de la SCJN
          </div>
          <div style={{ position: "absolute", right: 26, bottom: 62, opacity: sello, transform: `rotate(-12deg) scale(${interpolate(sello, [0, 1], [2.2, 1])})`, border: "6px solid #f33939", color: "#f33939", borderRadius: 16, padding: "8px 22px", fontFamily: sans, fontWeight: 900, fontSize: 50, letterSpacing: 4, background: "rgba(255,255,255,0.9)" }}>
            SUPERADA
          </div>
        </Tarjeta>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: flecha }}>
          <div style={{ fontFamily: mono, fontSize: 20, color: C.primary }}>superada por</div>
          <div style={{ height: 6, width: `${flecha * 100}%`, background: C.primary, borderRadius: 3, position: "relative" }}>
            <span style={{ position: "absolute", right: -6, top: -11, width: 0, height: 0, borderTop: "14px solid transparent", borderBottom: "14px solid transparent", borderLeft: `22px solid ${C.primary}` }} />
          </div>
          <div style={{ fontFamily: mono, fontSize: 20, color: C.primary }}>2025</div>
        </div>
        <Tarjeta en={tB} style={{ width: 640, display: "flex", flexDirection: "column", gap: 14, border: `3px solid ${C.primarySoft}` }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Chip en={tB} tono="morado">Jurisprudencia · Pleno</Chip>
            <span style={{ fontFamily: mono, fontSize: 20, color: C.muted }}>Registro 2030791</span>
          </div>
          <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 36, color: C.primary }}>P./J. 13/2025 (11a.)</div>
          <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 24, lineHeight: 1.35, color: C.ink2, textTransform: "uppercase" }}>
            Comisión Nacional de los Derechos Humanos. Cuando desecha un medio de impugnación constituye un acto de autoridad para efectos del juicio de amparo.
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Chip en={tB + 10} tono="verde">✓ Obligatoria</Chip>
            <Chip en={tB + 14} tono="morado">🔗 sjf2.scjn.gob.mx</Chip>
          </div>
        </Tarjeta>
      </div>
    </Lienzo>
  );
};
