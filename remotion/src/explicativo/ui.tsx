import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { aparece, clamp, useEntrada } from "../anim";
import { C } from "../brand";
import { sans, serif } from "../fonts";

// Lienzo 1920x1080: contenido entre y=130 y y=900 (abajo van subtítulos y barra de capítulos)
export const PAD = { top: 150, side: 140, bottom: 210 };

export const Lienzo: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={{ padding: `${PAD.top}px ${PAD.side}px ${PAD.bottom}px`, ...style }}>{children}</AbsoluteFill>
);

export const Kicker: React.FC<{ children: React.ReactNode; delay?: number; color?: string }> = ({ children, delay = 0, color = C.primary }) => {
  const p = useEntrada(delay);
  return (
    <div style={{ ...aparece(p, 20), fontFamily: sans, fontWeight: 700, fontSize: 26, letterSpacing: 5, textTransform: "uppercase", color }}>
      {children}
    </div>
  );
};

export const Titulo: React.FC<{ children: React.ReactNode; delay?: number; size?: number; color?: string; style?: React.CSSProperties }> = ({
  children, delay = 3, size = 64, color = C.ink, style,
}) => {
  const p = useEntrada(delay);
  return (
    <h2 style={{ ...aparece(p, 30), margin: 0, fontFamily: serif, fontWeight: 600, fontSize: size, lineHeight: 1.12, letterSpacing: -1, color, ...style }}>
      {children}
    </h2>
  );
};

/** Tarjeta blanca de marca que entra en el frame `en`. */
export const Tarjeta: React.FC<{ en: number; children: React.ReactNode; style?: React.CSSProperties; dist?: number }> = ({ en, children, style, dist = 40 }) => {
  const p = useEntrada(en, 16);
  return (
    <div
      style={{
        ...aparece(p, dist), background: C.white, border: `2px solid ${C.line}`, borderRadius: 26,
        boxShadow: "0 24px 60px rgba(17,4,66,0.08)", padding: "26px 30px", ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Chip: React.FC<{ children: React.ReactNode; en?: number; tono?: "morado" | "verde" | "gris" | "rojo" | "orquidea"; size?: number }> = ({
  children, en = 0, tono = "morado", size = 24,
}) => {
  const p = useEntrada(en, 14);
  const t = {
    morado: [C.primaryTint, C.primary],
    verde: [C.successTint, C.success],
    gris: ["#f2f4f8", C.muted],
    rojo: ["#fff2f0", "#f33939"],
    orquidea: ["#fbeeff", "#a326c7"],
  }[tono];
  return (
    <span
      style={{
        opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.85, 1])})`, display: "inline-flex", alignItems: "center", gap: 8,
        background: t[0], color: t[1], fontFamily: sans, fontWeight: 700, fontSize: size, padding: `${size * 0.32}px ${size * 0.7}px`, borderRadius: 999,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
};

/** Número que cuenta desde 0 a partir del frame `en`. */
export const Contador: React.FC<{ valor: number; en: number; dur?: number; style?: React.CSSProperties; sufijo?: string }> = ({ valor, en, dur = 36, style, sufijo = "" }) => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f, [en, en + dur], [0, valor], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) }));
  return <span style={{ fontVariantNumeric: "tabular-nums", ...style }}>{v.toLocaleString("es-MX")}{sufijo}</span>;
};

/** Paloma o spinner según el frame. */
export const Estado: React.FC<{ desde: number; listo: number; size?: number }> = ({ desde, listo, size = 34 }) => {
  const f = useCurrentFrame();
  if (f < desde) return <span style={{ width: size, height: size, borderRadius: size, border: `3px solid ${C.line}`, display: "inline-block", flexShrink: 0 }} />;
  if (f < listo)
    return <span style={{ width: size, height: size, borderRadius: size, border: `4px solid ${C.primarySoft}`, borderTopColor: C.primary, transform: `rotate(${f * 16}deg)`, display: "inline-block", flexShrink: 0 }} />;
  return (
    <span style={{ width: size, height: size, borderRadius: size, background: C.success, color: C.white, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.6, fontWeight: 800, flexShrink: 0, fontFamily: sans }}>
      ✓
    </span>
  );
};
