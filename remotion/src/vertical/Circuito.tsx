import { interpolate, useVideoConfig } from "remotion";
import { aparece, useEntrada } from "../anim";
import { C } from "../brand";
import { Tarjeta } from "../explicativo/ui";
import { sans } from "../fonts";
import { momentos, useMomento } from "../sync";
import type { Palabra } from "../types";
import { Columna, Encabezado } from "./ui";

const NIVELES = ["Pleno", "Salas", "Plenos Regionales", "Colegiados de tu circuito"];

export const Circuito: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const { fps } = useVideoConfig();
  const en = momentos(words, fps, ["pleno", "salas", "plenos", "colegiados"], (i) => 20 + i * 15);
  const tNL = useMomento(words, "nuevo", 110);
  const tCuarto = useMomento(words, "cuarto", 140);
  const tObl = useMomento(words, "separa", 170);
  const tOri = useMomento(words, "orienta", 190);
  const cuarto = useEntrada(tCuarto, 12);
  return (
    <Columna gap={24}>
      <Encabezado kicker="Obligatoriedad por circuito" titulo="Qué te obliga a ti, y qué solo te orienta" size={64} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, marginTop: 6 }}>
        {NIVELES.map((n, i) => <Nivel key={n} texto={n} i={i} en={en[i]} />)}
      </div>
      <Tarjeta en={tNL} style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: sans, fontSize: 34, color: C.ink2, padding: "20px 26px" }}>
        <span style={{ fontSize: 36 }}>📍</span> Litigas en <b style={{ color: C.ink }}>Nuevo León</b>
        <span style={{ ...aparece(cuarto, 0), marginLeft: "auto", background: C.primary, color: C.white, borderRadius: 999, padding: "10px 24px", fontWeight: 800, fontSize: 30 }}>
          Cuarto Circuito
        </span>
      </Tarjeta>
      <div style={{ display: "flex", gap: 18 }}>
        <Lista en={tObl} titulo="✓ Te obliga" color={C.success} fondo={C.successTint} items={["Pleno y Salas", "Plenos Regionales", "Colegiados del 4o."]} />
        <Lista en={tOri} titulo="Solo orienta" color={C.muted} fondo="#f2f4f8" items={["Tesis aisladas", "Otros circuitos"]} />
      </div>
    </Columna>
  );
};

const Nivel: React.FC<{ texto: string; i: number; en: number }> = ({ texto, i, en }) => {
  const p = useEntrada(en, 14);
  return (
    <div style={{ width: 420 + i * 150, opacity: p, transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`, background: i === 3 ? C.primary : [C.primaryDeep, "#2c0e9e", "#3f19c2"][i], color: C.white, borderRadius: 18, padding: "18px 0", textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 34, boxShadow: i === 3 ? "0 20px 50px rgba(101,58,255,0.4)" : undefined }}>
      {texto}
    </div>
  );
};

const Lista: React.FC<{ en: number; titulo: string; color: string; fondo: string; items: string[] }> = ({ en, titulo, color, fondo, items }) => {
  const p = useEntrada(en, 14);
  return (
    <div style={{ ...aparece(p, 30), flex: 1, background: fondo, borderRadius: 24, padding: "20px 24px", display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 32, color }}>{titulo}</div>
      {items.map((it) => <div key={it} style={{ fontFamily: sans, fontWeight: 600, fontSize: 28, color: C.ink2 }}>· {it}</div>)}
    </div>
  );
};
