import { useVideoConfig } from "remotion";
import { useEntrada } from "../anim";
import { C } from "../brand";
import { Chip } from "../explicativo/ui";
import { mono, sans } from "../fonts";
import { momentos, useMomento } from "../sync";
import type { Palabra } from "../types";
import { Columna, Encabezado, FlechaV } from "./ui";

const MORADO = "#a326c7";

// Puente real de la tesis 2018429 (II.1o.P. J/7 (10a.)) en el grafo de Consulto.
export const Convencional: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const { fps } = useVideoConfig();
  const fuentes = momentos(words, fps, ["interamericana", "comisión", "onu", "oit"], (i) => 15 + i * 12);
  const tSep = useMomento(words, "vinculante", 90);
  const tTesis = useMomento(words, "segundo", 150);
  const tConv = useMomento(words, "convención", 180);
  const tCasos = useMomento(words, "casos", 210);
  const tPuente = useMomento(words, "puente", 240);
  const puente = useEntrada(tPuente);
  return (
    <Columna gap={18}>
      <Encabezado kicker="Derecho internacional" titulo="Tus tesis, conectadas con el corpus iuris" size={62} />
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 4 }}>
        <Chip en={fuentes[0]} size={26}>Corte IDH · 585 casos · 20 opiniones</Chip>
        <Chip en={fuentes[1]} size={26}>CIDH</Chip>
        <Chip en={fuentes[2]} size={26}>Comités de la ONU</Chip>
        <Chip en={fuentes[3]} size={26}>Convenios OIT</Chip>
        <Chip en={fuentes[3] + 5} size={26}>UHRI</Chip>
        <Chip en={tSep} tono="verde" size={26}>Vinculante</Chip>
        <Chip en={tSep + 5} tono="gris" size={26}>Orientador</Chip>
      </div>
      <Bloque en={tTesis} titulo="México · Segundo Circuito" color={C.primary} items={["II.1o.P. J/7 (10a.)", "Arts. 17 y 20 constitucionales"]} />
      <FlechaV en={tConv - 6} alto={44} color={MORADO} />
      <Bloque en={tConv} titulo="Tratados" color={MORADO} items={["Convención Americana, art. 8.2 h)", "PIDCP, art. 14.2"]} />
      <FlechaV en={tCasos - 6} alto={44} color={MORADO} />
      <Bloque en={tCasos} titulo="Corte Interamericana" color={MORADO} items={["Mohamed vs. Argentina", "Liakat Ali Alibux vs. Surinam"]} />
      <div style={{ opacity: puente, transform: `translateY(${(1 - puente) * 20}px)`, alignSelf: "center", background: C.primaryDeep, color: C.white, borderRadius: 999, padding: "16px 34px", fontFamily: sans, fontWeight: 700, fontSize: 31, marginTop: 4 }}>
        Tu puente al control convencional
      </div>
    </Columna>
  );
};

const Bloque: React.FC<{ en: number; titulo: string; color: string; items: string[] }> = ({ en, titulo, color, items }) => {
  const p = useEntrada(en, 15);
  return (
    <div style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: C.white, border: `2px solid ${color}33`, borderRadius: 24, padding: "16px 26px", display: "flex", flexDirection: "column", gap: 6, boxShadow: "0 20px 50px rgba(17,4,66,0.08)" }}>
      <div style={{ fontFamily: mono, fontSize: 21, letterSpacing: 2, textTransform: "uppercase", color }}>{titulo}</div>
      {items.map((it, i) => <div key={it} style={{ fontFamily: sans, fontWeight: i === 0 ? 700 : 600, fontSize: 30, lineHeight: 1.25, color: C.ink }}>{it}</div>)}
    </div>
  );
};
