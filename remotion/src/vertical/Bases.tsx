import { useVideoConfig } from "remotion";
import { C } from "../brand";
import { Contador, Tarjeta } from "../explicativo/ui";
import { mono, sans } from "../fonts";
import { momentos } from "../sync";
import type { Palabra } from "../types";
import { Columna, Encabezado } from "./ui";

const BASES = [
  { clave: "trescientas", valor: 311738, nombre: "Tesis y jurisprudencia", detalle: "SCJN · link al Semanario" },
  { clave: "ciento", valor: 105856, nombre: "Sentencias y engroses", detalle: "El engrose completo" },
  { clave: "dieciséis", valor: 316, nombre: "Leyes federales vigentes", detalle: "55,224 artículos" },
  { clave: "setenta", valor: 277239, nombre: "Corpus internacional", detalle: "Corte IDH, CIDH, ONU, OIT" },
  { clave: "grafo", valor: 298963, nombre: "Relaciones en el grafo", detalle: "Las cuatro bases, cruzadas" },
];

export const Bases: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const { fps } = useVideoConfig();
  const en = momentos(words, fps, BASES.map((b) => b.clave), (i) => 20 + i * 45);
  return (
    <Columna gap={18}>
      <Encabezado kicker="Cinco bases oficiales" titulo="Todo lo que necesitas citar, en un lugar" size={64} />
      <div style={{ height: 4 }} />
      {BASES.map((b, i) => {
        const grafo = i === 4;
        return (
          <Tarjeta
            key={b.nombre}
            en={en[i]}
            dist={30}
            style={{ display: "flex", alignItems: "center", gap: 26, padding: "20px 28px", ...(grafo ? { background: C.primaryDeep, border: "none", boxShadow: "0 30px 80px rgba(101,58,255,0.35)" } : {}) }}
          >
            <div style={{ fontFamily: mono, fontSize: 22, color: grafo ? C.orchid : C.primary }}>0{i + 1}</div>
            <Contador valor={b.valor} en={en[i]} style={{ width: 290, fontFamily: sans, fontWeight: 800, fontSize: 62, letterSpacing: -2, color: grafo ? C.white : C.primary }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 32, lineHeight: 1.15, color: grafo ? C.white : C.ink }}>{b.nombre}</div>
              <div style={{ fontFamily: sans, fontSize: 25, color: grafo ? "rgba(255,255,255,0.75)" : C.muted }}>{b.detalle}</div>
            </div>
          </Tarjeta>
        );
      })}
    </Columna>
  );
};
