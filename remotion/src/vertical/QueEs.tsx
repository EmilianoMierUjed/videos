import { Img, staticFile, useVideoConfig } from "remotion";
import { useEntrada } from "../anim";
import { C } from "../brand";
import { Chip, Tarjeta } from "../explicativo/ui";
import { mono, sans, serif } from "../fonts";
import { momentos, useMomento } from "../sync";
import type { Palabra } from "../types";
import { Columna, Encabezado, FlechaV } from "./ui";

const ASISTENTES = ["Claude", "ChatGPT", "Claude Code", "Cursor", "Codex", "opencode"];
const FUENTES = ["SCJN · Semanario", "Cámara de Diputados", "Corte IDH · CIDH", "ONU · OIT"];

export const QueEs: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const { fps } = useVideoConfig();
  const [tConector, tClaude, tFuentes] = momentos(words, fps, ["conector", "claude", "fuentes"], (i) => 20 + i * 40);
  const tAdivina = useMomento(words, "adivina", 200);
  const fin = useEntrada(tAdivina);
  return (
    <Columna gap={22}>
      <Encabezado kicker="Qué es Consulto" titulo="Un conector entre tu IA y las fuentes oficiales" size={64} />
      <Tarjeta en={tConector} style={{ display: "flex", alignItems: "center", gap: 24, background: C.primaryDeep, border: "none", boxShadow: "0 30px 80px rgba(101,58,255,0.35)", padding: "24px 30px", marginTop: 8 }}>
        <Img src={staticFile("brand/consulto-icon.svg")} style={{ width: 84, height: 84, filter: "brightness(1.6)" }} />
        <div>
          <div style={{ fontFamily: serif, fontWeight: 600, fontSize: 50, letterSpacing: 4, color: C.white }}>CONSULTO</div>
          <div style={{ fontFamily: mono, fontSize: 24, color: "rgba(255,255,255,0.75)" }}>conector MCP · solo lectura</div>
        </div>
      </Tarjeta>
      <div style={{ display: "flex", gap: 20 }}>
        <Tarjeta en={tClaude} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, padding: "22px 24px" }}>
          <Etiqueta>Tu asistente</Etiqueta>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {ASISTENTES.map((a, i) => <Chip key={a} en={tClaude + 3 + i * 3} tono="gris" size={26}>{a}</Chip>)}
          </div>
        </Tarjeta>
        <Tarjeta en={tFuentes} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, padding: "22px 24px" }}>
          <Etiqueta>Fuentes oficiales</Etiqueta>
          {FUENTES.map((s, i) => <Fuente key={s} en={tFuentes + 3 + i * 4}>{s}</Fuente>)}
        </Tarjeta>
      </div>
      <FlechaV en={tFuentes + 10} alto={60} texto="cada cita con su link oficial" />
      <div style={{ opacity: fin, transform: `translateY(${(1 - fin) * 20}px)`, textAlign: "center", fontFamily: serif, fontSize: 60, color: C.ink }}>
        Ya no adivina: <span style={{ color: C.primary, fontStyle: "italic" }}>consulta.</span>
      </div>
    </Columna>
  );
};

const Etiqueta: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 24, letterSpacing: 3, textTransform: "uppercase", color: C.muted }}>{children}</div>
);

const Fuente: React.FC<{ en: number; children: React.ReactNode }> = ({ en, children }) => {
  const p = useEntrada(en);
  return (
    <div style={{ opacity: p, display: "flex", alignItems: "center", gap: 12, fontFamily: sans, fontWeight: 600, fontSize: 28, color: C.ink2 }}>
      <span style={{ width: 12, height: 12, borderRadius: 6, background: C.success, flexShrink: 0 }} />{children}
    </div>
  );
};
