import { C, DATOS } from "../brand";
import { Chip, Tarjeta } from "../explicativo/ui";
import { mono, sans } from "../fonts";
import { useMomento } from "../sync";
import type { Palabra } from "../types";
import { Columna, Encabezado } from "./ui";

const OTROS = ["ChatGPT", "Claude Code", "Cursor", "Codex", "opencode"];

export const Empieza: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const tLink = useMomento(words, "link", 10);
  const tClaude = useMomento(words, "claude", 50);
  const tGratis = useMomento(words, "doscientas", 100);
  const tPrecio = useMomento(words, "trescientos", 140);
  return (
    <Columna gap={24}>
      <Encabezado kicker="Empieza en un minuto" titulo="En el asistente que ya usas" size={66} />
      <Tarjeta en={tLink} style={{ display: "flex", alignItems: "center", gap: 18, padding: "22px 28px", marginTop: 6 }}>
        <span style={{ fontSize: 44 }}>🔗</span>
        <div>
          <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 36, color: C.ink }}>Cada cita, con su link oficial</div>
          <div style={{ fontFamily: mono, fontSize: 22, color: C.muted }}>Si no está en las bases, te lo dice</div>
        </div>
      </Tarjeta>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Chip en={tClaude} tono="verde" size={30}>Claude · incluso gratis</Chip>
        {OTROS.map((x, i) => <Chip key={x} en={tClaude + 6 + i * 3} tono="gris" size={30}>{x}</Chip>)}
      </div>
      <Tarjeta en={tGratis} style={{ background: C.successTint, border: "none", padding: "24px 30px" }}>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 54, color: C.success }}>200 búsquedas gratis</div>
        <div style={{ fontFamily: sans, fontSize: 28, color: C.ink2 }}>Sin tarjeta. Alcanzan para 25 a 50 investigaciones.</div>
      </Tarjeta>
      <Tarjeta en={tPrecio} style={{ padding: "24px 30px" }}>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 54, color: C.primary }}>{DATOS.precio}</div>
        <div style={{ fontFamily: sans, fontSize: 28, color: C.ink2 }}>Consultas ilimitadas. Un solo plan.</div>
      </Tarjeta>
    </Columna>
  );
};
