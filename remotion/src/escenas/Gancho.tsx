import { AbsoluteFill, interpolate } from "remotion";
import { aparece, useEntrada } from "../anim";
import { C, SAFE } from "../brand";
import { Resaltado } from "../components/Resaltado";
import { sans, serif } from "../fonts";

/** Gancho de apertura: frase grande en serif, palabra por palabra. */
export const Gancho: React.FC<{ kicker?: string; titulo: string; resaltar?: string[] }> = ({ kicker, titulo, resaltar }) => {
  const k = useEntrada(0);
  const palabras = titulo.split(" ");
  return (
    <AbsoluteFill style={{ padding: `${SAFE.top + 120}px ${SAFE.side}px ${SAFE.bottom}px`, justifyContent: "center" }}>
      {kicker && (
        <div style={{ ...aparece(k), fontFamily: sans, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: C.primary, textTransform: "uppercase", marginBottom: 36 }}>
          {kicker}
        </div>
      )}
      <h1 style={{ margin: 0, fontFamily: serif, fontWeight: 600, fontSize: 112, lineHeight: 1.06, letterSpacing: -2, color: C.ink }}>
        {palabras.map((p, i) => (
          <Palabra key={i} i={i}>
            <Resaltado texto={p} resaltar={resaltar} />
          </Palabra>
        ))}
      </h1>
    </AbsoluteFill>
  );
};

const Palabra: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => {
  const p = useEntrada(4 + i * 3, 14);
  return (
    <span style={{ display: "inline-block", marginRight: "0.24em", opacity: p, transform: `translateY(${interpolate(p, [0, 1], [50, 0])}px)`, filter: `blur(${interpolate(p, [0, 1], [8, 0])}px)` }}>
      {children}
    </span>
  );
};
