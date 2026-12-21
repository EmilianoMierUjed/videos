import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { aparece, clamp, useEntrada } from "../anim";
import { C, SAFE } from "../brand";
import { sans, serif } from "../fonts";

// Escenas verticales (Reel 1080x1920): contenido entre y=220 y y≈1300; abajo van los subtítulos.
export const VPAD = { top: SAFE.top, side: 70 };

export const Columna: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 36, style }) => (
  <AbsoluteFill style={{ padding: `${VPAD.top}px ${VPAD.side}px 0`, display: "flex", flexDirection: "column", gap, ...style }}>{children}</AbsoluteFill>
);

/** Encabezado: kicker + título serif. */
export const Encabezado: React.FC<{ kicker: string; titulo: React.ReactNode; size?: number }> = ({ kicker, titulo, size = 68 }) => {
  const k = useEntrada(0);
  const t = useEntrada(3);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ ...aparece(k, 20), fontFamily: sans, fontWeight: 700, fontSize: 28, letterSpacing: 4, textTransform: "uppercase", color: C.primary }}>{kicker}</div>
      <h2 style={{ ...aparece(t, 30), margin: 0, fontFamily: serif, fontWeight: 600, fontSize: size, lineHeight: 1.1, letterSpacing: -1, color: C.ink }}>{titulo}</h2>
    </div>
  );
};

/** Flecha vertical que se dibuja a partir del frame `en`. */
export const FlechaV: React.FC<{ en: number; alto?: number; color?: string; texto?: string }> = ({ en, alto = 70, color = C.primary, texto }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [en, en + 12], [0, 1], clamp);
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, height: alto, opacity: p > 0 ? 1 : 0 }}>
      <div style={{ position: "relative", width: 6, height: alto - 14, alignSelf: "flex-start" }}>
        <div style={{ width: 6, height: `${p * 100}%`, background: color, borderRadius: 3 }} />
        <span style={{ position: "absolute", left: -11, top: `${p * 100}%`, width: 0, height: 0, borderLeft: "14px solid transparent", borderRight: "14px solid transparent", borderTop: `20px solid ${color}`, opacity: p }} />
      </div>
      {texto && <span style={{ fontFamily: "'Roboto Mono', monospace", fontSize: 26, color, opacity: p }}>{texto}</span>}
    </div>
  );
};
