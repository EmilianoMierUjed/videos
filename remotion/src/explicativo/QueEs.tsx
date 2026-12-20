import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, useEntrada } from "../anim";
import { C } from "../brand";
import { mono, sans, serif } from "../fonts";
import { momentos, useMomento } from "../sync";
import type { Palabra } from "../types";
import { Chip, Kicker, Lienzo, Tarjeta, Titulo } from "./ui";

export const QueEs: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const { fps } = useVideoConfig();
  const [tConector, tClaude, tFuentes] = momentos(words, fps, ["conector", "claude", "fuentes"], (i) => 30 + i * 60);
  const tAdivina = useMomento(words, "adivina", 300);
  const fin = useEntrada(tAdivina);
  return (
    <Lienzo style={{ gap: 46 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Kicker>Qué es Consulto</Kicker>
        <Titulo>Un conector entre tu asistente y las fuentes oficiales</Titulo>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 400 }}>
        <Tarjeta en={tClaude} style={{ width: 430, display: "flex", flexDirection: "column", gap: 18 }}>
          <Etiqueta>Tu asistente de IA</Etiqueta>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            {["Claude", "ChatGPT", "Claude Code", "Cursor", "Codex", "opencode"].map((a, i) => <Chip key={a} en={tClaude + 4 + i * 3} tono="gris" size={28}>{a}</Chip>)}
          </div>
        </Tarjeta>
        <Flujo en={tConector} />
        <Tarjeta en={tConector} style={{ width: 420, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, background: C.primaryDeep, border: "none", boxShadow: "0 30px 80px rgba(101,58,255,0.35)" }}>
          <Img src={staticFile("brand/consulto-icon.svg")} style={{ width: 92, height: 92, filter: "brightness(1.6)" }} />
          <div style={{ fontFamily: serif, fontWeight: 600, fontSize: 48, letterSpacing: 4, color: C.white }}>CONSULTO</div>
          <div style={{ fontFamily: mono, fontSize: 22, color: "rgba(255,255,255,0.75)" }}>conector MCP · solo lectura</div>
        </Tarjeta>
        <Flujo en={tFuentes} />
        <Tarjeta en={tFuentes} style={{ width: 430, display: "flex", flexDirection: "column", gap: 14 }}>
          <Etiqueta>Fuentes oficiales</Etiqueta>
          {["SCJN · Semanario Judicial", "Cámara de Diputados", "Corte IDH · CIDH", "ONU · OIT"].map((s, i) => (
            <Fuente key={s} en={tFuentes + 4 + i * 4}>{s}</Fuente>
          ))}
        </Tarjeta>
      </div>
      <div style={{ opacity: fin, textAlign: "center", fontFamily: serif, fontSize: 50, color: C.ink }}>
        Ya no adivina: <span style={{ color: C.primary, fontStyle: "italic" }}>consulta.</span>
      </div>
    </Lienzo>
  );
};

const Etiqueta: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 22, letterSpacing: 3, textTransform: "uppercase", color: C.muted }}>{children}</div>
);

const Fuente: React.FC<{ en: number; children: React.ReactNode }> = ({ en, children }) => {
  const p = useEntrada(en);
  return (
    <div style={{ opacity: p, display: "flex", alignItems: "center", gap: 12, fontFamily: sans, fontWeight: 600, fontSize: 30, color: C.ink2 }}>
      <span style={{ width: 10, height: 10, borderRadius: 5, background: C.success }} />{children}
    </div>
  );
};

/** Línea con pulsos que viajan en ambos sentidos. */
const Flujo: React.FC<{ en: number }> = ({ en }) => {
  const f = useCurrentFrame();
  const w = interpolate(f, [en, en + 14], [0, 100], clamp);
  return (
    <div style={{ flex: 1, margin: "0 18px", height: 4, background: C.primarySoft, position: "relative", clipPath: `inset(0 ${100 - w}% 0 0)` }}>
      {[0, 1, 2].map((k) => {
        const x = ((f * 1.6 + k * 33) % 100);
        return <span key={k} style={{ position: "absolute", top: -6, left: `${k === 1 ? 100 - x : x}%`, width: 16, height: 16, borderRadius: 8, background: k === 1 ? C.orchid : C.primary }} />;
      })}
    </div>
  );
};
