import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../brand";
import { sans } from "../fonts";
import type { Palabra } from "../types";

/** Parte la lista de palabras en "páginas" cortas, cortando en signos de puntuación y pausas. */
export const paginar = (words: Palabra[], MAX_PALABRAS = 4, MAX_CHARS = 22) => {
  const pags: Palabra[][] = [];
  let cur: Palabra[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const chars = cur.map((x) => x.text).join(" ").length;
    const sig = words[i + 1];
    const pausa = sig ? sig.startMs - w.endMs > 280 : true;
    if (cur.length >= MAX_PALABRAS || chars >= MAX_CHARS || /[.,;:?!]$/.test(w.text) || pausa) {
      pags.push(cur);
      cur = [];
    }
  });
  if (cur.length) pags.push(cur);
  return pags;
};

/** Subtítulos estilo Reels: palabra activa en píldora morada. `words` en ms absolutos del video. */
export const Subtitulos: React.FC<{
  words: Palabra[];
  top?: number;
  fontSize?: number;
  maxPalabras?: number;
  maxChars?: number;
  side?: number;
}> = ({ words, top = 1330, fontSize = 68, maxPalabras = 4, maxChars = 22, side = 80 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const pags = paginar(words, maxPalabras, maxChars);
  const pag = pags.find((p, i) => {
    const fin = pags[i + 1] ? pags[i + 1][0].startMs : p[p.length - 1].endMs + 400;
    return ms >= p[0].startMs - 60 && ms < fin;
  });
  if (!pag) return null;
  const entrada = interpolate(ms, [pag[0].startMs - 60, pag[0].startMs + 90], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute", left: side, right: side, top, display: "flex", flexWrap: "wrap",
        justifyContent: "center", gap: `${fontSize * 0.09}px ${fontSize * 0.2}px`, fontFamily: sans, fontWeight: 800, fontSize,
        lineHeight: 1.15, letterSpacing: -1, opacity: entrada,
        transform: `scale(${interpolate(entrada, [0, 1], [0.92, 1])})`,
      }}
    >
      {pag.map((w, i) => {
        const activa = ms >= w.startMs - 30 && ms < (pag[i + 1]?.startMs ?? w.endMs + 400);
        return (
          <span
            key={i}
            style={{
              padding: `2px ${fontSize * 0.24}px`, borderRadius: fontSize * 0.26,
              backgroundColor: activa ? C.primary : "rgba(255,255,255,0.88)",
              color: activa ? C.white : C.ink,
              boxShadow: activa ? "0 10px 30px rgba(101,58,255,0.35)" : "0 6px 20px rgba(17,4,66,0.08)",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
