import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, useEntrada } from "../anim";
import { C } from "../brand";
import { mono, sans } from "../fonts";
import { momentos, useMomento } from "../sync";
import type { Palabra } from "../types";
import { Chip, Kicker, Lienzo, Titulo } from "./ui";

// Puente real de la tesis 2018429 (II.1o.P. J/7 (10a.)) en el grafo de Consulto.
export const Convencional: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const { fps } = useVideoConfig();
  const f = useCurrentFrame();
  const fuentes = momentos(words, fps, ["interamericana", "comisión", "onu", "oit"], (i) => 20 + i * 25);
  const tSep = useMomento(words, "vinculante", 200);
  const tTesis = useMomento(words, "segundo", 330);
  const tConv = useMomento(words, "convención", 380);
  const tCasos = useMomento(words, "casos", 420);
  const tPuente = useMomento(words, "puente", 470);
  const puente = useEntrada(tPuente);
  const l1 = interpolate(f, [tConv - 4, tConv + 12], [0, 1], clamp);
  const l2 = interpolate(f, [tCasos - 4, tCasos + 12], [0, 1], clamp);
  return (
    <Lienzo style={{ gap: 30 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Kicker>Corpus internacional de derechos humanos</Kicker>
        <Titulo>Tus tesis, conectadas con el derecho internacional</Titulo>
      </div>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
        <Chip en={fuentes[0]} size={26}>Corte IDH · 585 casos · 20 opiniones consultivas</Chip>
        <Chip en={fuentes[1]} size={26}>CIDH</Chip>
        <Chip en={fuentes[2]} size={26}>Comités de la ONU</Chip>
        <Chip en={fuentes[3]} size={26}>Convenios OIT</Chip>
        <Chip en={fuentes[3] + 6} size={26}>UHRI</Chip>
        <span style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
          <Chip en={tSep} tono="verde" size={24}>Vinculante</Chip>
          <Chip en={tSep + 6} tono="gris" size={24}>Orientador</Chip>
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "stretch", gap: 0, marginTop: 10 }}>
        <Bloque en={tTesis} titulo="México" color={C.primary} items={["II.1o.P. J/7 (10a.) · Segundo Circuito", "Art. 17 y 20 constitucionales", "Art. 461 CNPP"]} />
        <Linea p={l1} />
        <Bloque en={tConv} titulo="Tratados" color="#a326c7" items={["Convención Americana, art. 8.2 h)", "Pacto Internacional (PIDCP), art. 14.2"]} />
        <Linea p={l2} />
        <Bloque en={tCasos} titulo="Corte Interamericana" color="#a326c7" items={["Mohamed vs. Argentina", "Liakat Ali Alibux vs. Surinam"]} />
      </div>
      <div style={{ opacity: puente, transform: `translateY(${(1 - puente) * 20}px)`, alignSelf: "center", background: C.primaryDeep, color: C.white, borderRadius: 999, padding: "16px 40px", fontFamily: sans, fontWeight: 700, fontSize: 32 }}>
        Tu puente para el control de convencionalidad
      </div>
    </Lienzo>
  );
};

const Bloque: React.FC<{ en: number; titulo: string; color: string; items: string[] }> = ({ en, titulo, color, items }) => {
  const p = useEntrada(en, 15);
  return (
    <div style={{ flex: 1, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: C.white, border: `2px solid ${color}33`, borderRadius: 24, padding: "22px 26px", display: "flex", flexDirection: "column", gap: 12, boxShadow: "0 20px 50px rgba(17,4,66,0.08)" }}>
      <div style={{ fontFamily: mono, fontSize: 20, letterSpacing: 2, textTransform: "uppercase", color }}>{titulo}</div>
      {items.map((it, i) => <div key={it} style={{ fontFamily: sans, fontWeight: i === 0 ? 700 : 600, fontSize: 27, lineHeight: 1.3, color: C.ink }}>{it}</div>)}
    </div>
  );
};

const Linea: React.FC<{ p: number }> = ({ p }) => (
  <div style={{ width: 70, display: "flex", alignItems: "center" }}>
    <div style={{ height: 5, width: `${p * 100}%`, background: "#a326c7", borderRadius: 3 }} />
  </div>
);
