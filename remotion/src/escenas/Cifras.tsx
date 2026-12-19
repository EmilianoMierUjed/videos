import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { aparece, clamp, easeOut, useEntrada } from "../anim";
import { C, SAFE } from "../brand";
import { sans, serif } from "../fonts";

type Cifra = { valor: number; sufijo?: string; etiqueta: string };

/** Contadores que suben hasta la cifra real. */
export const Cifras: React.FC<{ titulo?: string; cifras: Cifra[] }> = ({ titulo, cifras }) => {
  const t = useEntrada(0);
  return (
    <AbsoluteFill style={{ padding: `${SAFE.top + 40}px ${SAFE.side}px`, gap: 40 }}>
      {titulo && (
        <h2 style={{ ...aparece(t), margin: 0, fontFamily: serif, fontWeight: 600, fontSize: 80, lineHeight: 1.1, letterSpacing: -1.5, color: C.ink }}>{titulo}</h2>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
        {cifras.slice(0, 4).map((c, i) => <Fila key={i} c={c} delay={6 + i * 7} />)}
      </div>
    </AbsoluteFill>
  );
};

const Fila: React.FC<{ c: Cifra; delay: number }> = ({ c, delay }) => {
  const f = useCurrentFrame();
  const p = useEntrada(delay, 16);
  const v = Math.round(interpolate(f, [delay, delay + 34], [0, c.valor], { ...clamp, easing: easeOut }));
  return (
    <div style={{ ...aparece(p, 40), background: C.white, borderRadius: 30, border: `2px solid ${C.line}`, padding: "26px 36px", boxShadow: "0 18px 40px rgba(17,4,66,0.07)" }}>
      <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 100, letterSpacing: -3, lineHeight: 1, color: C.primary, fontVariantNumeric: "tabular-nums" }}>
        {v.toLocaleString("es-MX")}{c.sufijo ?? ""}
      </div>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 40, color: C.ink2, marginTop: 8 }}>{c.etiqueta}</div>
    </div>
  );
};
