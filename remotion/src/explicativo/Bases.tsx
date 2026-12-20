import { useVideoConfig } from "remotion";
import { C } from "../brand";
import { mono, sans } from "../fonts";
import { momentos } from "../sync";
import type { Palabra } from "../types";
import { Contador, Kicker, Lienzo, Tarjeta, Titulo } from "./ui";

const BASES = [
  { clave: "trescientas", valor: 311738, nombre: "Tesis y jurisprudencia", detalle: "SCJN · registro digital y link al Semanario", src: "sjf2.scjn.gob.mx" },
  { clave: "ciento", valor: 105856, nombre: "Sentencias y engroses", detalle: "El engrose completo, no el extracto", src: "scjn.gob.mx" },
  { clave: "dieciséis", valor: 316, nombre: "Leyes federales vigentes", detalle: "55,224 artículos, con transitorios", src: "diputados.gob.mx" },
  { clave: "setenta", valor: 277239, nombre: "Corpus internacional", detalle: "Corte IDH, CIDH, comités ONU, OIT", src: "oas.org · undocs.org" },
  { clave: "grafo", valor: 298963, nombre: "Grafo de relaciones", detalle: "Las cuatro bases, cruzadas", src: "472,063 documentos" },
];

export const Bases: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const { fps } = useVideoConfig();
  const en = momentos(words, fps, BASES.map((b) => b.clave), (i) => 30 + i * 70);
  return (
    <Lienzo style={{ gap: 50 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Kicker>Cinco bases oficiales</Kicker>
        <Titulo>Todo el derecho que necesitas citar, en un solo lugar</Titulo>
      </div>
      <div style={{ display: "flex", gap: 22 }}>
        {BASES.map((b, i) => {
          const grafo = i === 4;
          return (
            <Tarjeta key={b.nombre} en={en[i]} style={{ flex: 1, minHeight: 360, display: "flex", flexDirection: "column", gap: 14, ...(grafo ? { background: C.primaryDeep, border: "none", boxShadow: "0 30px 80px rgba(101,58,255,0.35)" } : {}) }}>
              <div style={{ fontFamily: mono, fontSize: 20, color: grafo ? C.orchid : C.primary }}>0{i + 1}</div>
              <Contador valor={b.valor} en={en[i]} style={{ fontFamily: sans, fontWeight: 800, fontSize: 64, letterSpacing: -2, color: grafo ? C.white : C.primary }} />
              <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 30, lineHeight: 1.2, color: grafo ? C.white : C.ink }}>{b.nombre}</div>
              <div style={{ fontFamily: sans, fontSize: 24, lineHeight: 1.35, color: grafo ? "rgba(255,255,255,0.75)" : C.muted, flex: 1 }}>{b.detalle}</div>
              <div style={{ fontFamily: mono, fontSize: 18, color: grafo ? "rgba(255,255,255,0.6)" : C.muted }}>{grafo ? b.src : `🔗 ${b.src}`}</div>
            </Tarjeta>
          );
        })}
      </div>
    </Lienzo>
  );
};
