import { AbsoluteFill, interpolate, useVideoConfig } from "remotion";
import { aparece, useEntrada } from "../anim";
import { C, SAFE } from "../brand";
import { sans, serif } from "../fonts";

/** Lista de dolores: tarjetas que caen una tras otra y quedan tachadas al final. */
export const Problema: React.FC<{ titulo: string; items: string[]; durationInFrames: number }> = ({ titulo, items, durationInFrames }) => {
  const { fps } = useVideoConfig();
  const t = useEntrada(0);
  const paso = Math.max(6, Math.floor((durationInFrames - fps) / Math.max(items.length, 1) / 1.4));
  return (
    <AbsoluteFill style={{ padding: `${SAFE.top + 40}px ${SAFE.side}px`, gap: 34 }}>
      <h2 style={{ ...aparece(t), margin: 0, fontFamily: serif, fontWeight: 600, fontSize: 88, lineHeight: 1.08, color: C.ink, letterSpacing: -1.5 }}>
        {titulo}
      </h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 20 }}>
        {items.map((it, i) => (
          <Item key={i} texto={it} delay={8 + i * paso} rot={i % 2 ? 1.2 : -1.2} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Item: React.FC<{ texto: string; delay: number; rot: number }> = ({ texto, delay, rot }) => {
  const p = useEntrada(delay, 13);
  return (
    <div
      style={{
        opacity: p, transform: `translateX(${interpolate(p, [0, 1], [-120, 0])}px) rotate(${rot * p}deg)`,
        background: C.white, border: `2px solid ${C.line}`, borderRadius: 28, padding: "28px 36px",
        fontFamily: sans, fontWeight: 600, fontSize: 48, color: C.ink2, display: "flex", alignItems: "center", gap: 24,
        boxShadow: "0 18px 40px rgba(17,4,66,0.07)",
      }}
    >
      <span style={{ width: 52, height: 52, borderRadius: 26, background: "#fff2f0", color: "#f33939", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, fontWeight: 800, flexShrink: 0 }}>✕</span>
      {texto}
    </div>
  );
};
