import { AbsoluteFill } from "remotion";
import { aparece, useEntrada } from "../anim";
import { C, SAFE } from "../brand";
import { Resaltado } from "../components/Resaltado";
import { sans, serif } from "../fonts";

/** Frase de apoyo grande, centrada. */
export const Texto: React.FC<{ kicker?: string; titulo: string; subtitulo?: string; resaltar?: string[] }> = ({ kicker, titulo, subtitulo, resaltar }) => {
  const a = useEntrada(0);
  const b = useEntrada(8);
  const c = useEntrada(16);
  return (
    <AbsoluteFill style={{ padding: `${SAFE.top + 80}px ${SAFE.side}px ${SAFE.bottom + 200}px`, justifyContent: "center", gap: 34 }}>
      {kicker && <div style={{ ...aparece(a), fontFamily: sans, fontWeight: 700, fontSize: 38, letterSpacing: 6, textTransform: "uppercase", color: C.primary }}>{kicker}</div>}
      <h2 style={{ ...aparece(b), margin: 0, fontFamily: serif, fontWeight: 600, fontSize: 96, lineHeight: 1.08, letterSpacing: -1.5, color: C.ink }}>
        <Resaltado texto={titulo} resaltar={resaltar} />
      </h2>
      {subtitulo && <p style={{ ...aparece(c), margin: 0, fontFamily: sans, fontSize: 46, lineHeight: 1.35, color: C.muted }}>{subtitulo}</p>}
    </AbsoluteFill>
  );
};
