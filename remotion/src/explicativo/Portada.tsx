import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { aparece, clamp, useEntrada } from "../anim";
import { C } from "../brand";
import { sans, serif } from "../fonts";
import { useMomento } from "../sync";
import type { Palabra } from "../types";

export const Portada: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const f = useCurrentFrame();
  const logo = useEntrada(0, 14);
  const nombre = useEntrada(8);
  const tNo = useMomento(words, "buscador", 70);
  const tAgente = useMomento(words, "agente", 120);
  const no = useEntrada(tNo);
  const si = useEntrada(tAgente);
  const tachar = interpolate(f, [tNo + 12, tNo + 24], [0, 100], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 34, textAlign: "center" }}>
      <Img src={staticFile("brand/consulto-icon.svg")} style={{ width: 150, height: 150, opacity: logo, transform: `scale(${interpolate(logo, [0, 1], [0.6, 1])}) rotate(${interpolate(logo, [0, 1], [-40, 0])}deg)` }} />
      <div style={{ ...aparece(nombre, 30), fontFamily: sans, fontWeight: 700, fontSize: 26, letterSpacing: 8, color: C.primary, textTransform: "uppercase" }}>
        Asistente de investigación jurídica
      </div>
      <h1 style={{ ...aparece(nombre, 40), margin: 0, fontFamily: serif, fontWeight: 600, fontSize: 168, letterSpacing: 10, color: C.ink, lineHeight: 1 }}>CONSULTO</h1>
      <div style={{ height: 70, position: "relative", width: 1400 }}>
        <div style={{ ...aparece(no, 20), position: "absolute", inset: 0, fontFamily: serif, fontSize: 52, color: C.muted, opacity: no * (1 - si) }}>
          <span style={{ position: "relative" }}>
            otro buscador de tesis
            <span style={{ position: "absolute", left: 0, top: "52%", height: 5, width: `${tachar}%`, background: "#f33939", borderRadius: 3 }} />
          </span>
        </div>
        <div style={{ ...aparece(si, 20), position: "absolute", inset: 0, fontFamily: serif, fontSize: 56, color: C.ink }}>
          un <span style={{ color: C.primary, fontStyle: "italic" }}>agente de investigación jurídica</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
