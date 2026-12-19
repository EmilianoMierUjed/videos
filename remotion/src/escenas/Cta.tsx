import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { aparece, useEntrada } from "../anim";
import { C, DATOS, SAFE } from "../brand";
import { Logo } from "../components/Logo";
import { mono, sans, serif } from "../fonts";

/** Cierre: logo, promesa, botón con la URL y la oferta de prueba. */
export const Cta: React.FC<{ titulo: string; subtitulo?: string; boton?: string }> = ({ titulo, subtitulo, boton }) => {
  const f = useCurrentFrame();
  const a = useEntrada(0);
  const b = useEntrada(8);
  const c = useEntrada(16, 12);
  const d = useEntrada(26);
  const pulso = 1 + Math.sin(f / 6) * 0.018 * c;
  return (
    <AbsoluteFill style={{ padding: `${SAFE.top}px ${SAFE.side}px ${SAFE.bottom}px`, justifyContent: "center", alignItems: "center", textAlign: "center", gap: 46 }}>
      <div style={aparece(a)}><Logo size={58} color={C.white} /></div>
      <h2 style={{ ...aparece(b), margin: 0, fontFamily: serif, fontWeight: 600, fontSize: 92, lineHeight: 1.08, letterSpacing: -1.5, color: C.white }}>{titulo}</h2>
      {subtitulo && <p style={{ ...aparece(b), margin: 0, fontFamily: sans, fontSize: 44, lineHeight: 1.35, color: "rgba(255,255,255,0.78)" }}>{subtitulo}</p>}
      <div
        style={{
          opacity: c, transform: `scale(${interpolate(c, [0, 1], [0.7, 1]) * pulso})`,
          background: C.white, color: C.primary, borderRadius: 999, padding: "34px 64px",
          fontFamily: sans, fontWeight: 800, fontSize: 56, boxShadow: "0 30px 80px rgba(221,89,255,0.45)",
        }}
      >
        {boton ?? DATOS.url}
      </div>
      <div style={{ ...aparece(d), fontFamily: mono, fontSize: 34, color: "rgba(255,255,255,0.85)" }}>
        {DATOS.gratis}
      </div>
    </AbsoluteFill>
  );
};
