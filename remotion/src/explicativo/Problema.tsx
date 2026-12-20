import { interpolate, useVideoConfig } from "remotion";
import { useEntrada } from "../anim";
import { C } from "../brand";
import { sans } from "../fonts";
import { momentos } from "../sync";
import type { Palabra } from "../types";
import { Kicker, Lienzo, Titulo } from "./ui";

export const Problema: React.FC<{ words: Palabra[]; titulo: string; items: string[] }> = ({ words, titulo, items }) => {
  const { fps } = useVideoConfig();
  const t = momentos(words, fps, ["registro", "superó", "semanario", "mano"], (i) => 40 + i * 50);
  // el 3.º (circuito) no se menciona: entra entre el 2.º y el 4.º
  const en = [t[0], t[1], Math.round((t[1] + t[3]) / 2), t[3]];
  return (
    <Lienzo style={{ flexDirection: "row", alignItems: "center", gap: 90 }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24 }}>
        <Kicker>El problema</Kicker>
        <Titulo size={76}>{titulo}</Titulo>
      </div>
      <div style={{ width: 760, display: "flex", flexDirection: "column", gap: 20 }}>
        {items.map((it, i) => <Item key={i} texto={it} en={en[i] ?? 40 + i * 40} />)}
      </div>
    </Lienzo>
  );
};

const Item: React.FC<{ texto: string; en: number }> = ({ texto, en }) => {
  const p = useEntrada(en, 13);
  return (
    <div style={{ opacity: p, transform: `translateX(${interpolate(p, [0, 1], [80, 0])}px)`, background: C.white, border: `2px solid ${C.line}`, borderRadius: 22, padding: "24px 30px", display: "flex", alignItems: "center", gap: 22, fontFamily: sans, fontWeight: 600, fontSize: 36, color: C.ink2, boxShadow: "0 18px 40px rgba(17,4,66,0.07)" }}>
      <span style={{ width: 46, height: 46, borderRadius: 23, background: "#fff2f0", color: "#f33939", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, fontWeight: 800, flexShrink: 0 }}>✕</span>
      {texto}
    </div>
  );
};
