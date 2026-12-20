import { interpolate, useVideoConfig } from "remotion";
import { aparece, useEntrada } from "../anim";
import { C } from "../brand";
import { sans } from "../fonts";
import { momentos, useMomento } from "../sync";
import type { Palabra } from "../types";
import { Kicker, Lienzo, Tarjeta, Titulo } from "./ui";

const NIVELES = ["Pleno", "Salas", "Plenos Regionales", "Colegiados de tu circuito"];

export const Circuito: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const { fps } = useVideoConfig();
  const en = momentos(words, fps, ["pleno", "salas", "plenos", "colegiados"], (i) => 60 + i * 20);
  const tNL = useMomento(words, "nuevo", 220);
  const tCuarto = useMomento(words, "cuarto", 260);
  const tObl = useMomento(words, "separa", 320);
  const tOri = useMomento(words, "obligatorio", 350);
  const cuarto = useEntrada(tCuarto, 12);
  return (
    <Lienzo style={{ gap: 40 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Kicker>Obligatoriedad por circuito</Kicker>
        <Titulo>Sabe qué te obliga a ti, y qué solo te orienta</Titulo>
      </div>
      <div style={{ display: "flex", gap: 80, alignItems: "center" }}>
        <div style={{ width: 640, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          {NIVELES.map((n, i) => <Nivel key={n} texto={n} i={i} en={en[i]} />)}
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22 }}>
          <Tarjeta en={tNL} style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: sans, fontSize: 32, color: C.ink2 }}>
            <span style={{ fontSize: 34 }}>📍</span> Litigo en <b style={{ color: C.ink }}>Nuevo León</b>
            <span style={{ ...aparece(cuarto, 0), marginLeft: "auto", background: C.primary, color: C.white, borderRadius: 999, padding: "10px 24px", fontWeight: 800 }}>
              Cuarto Circuito
            </span>
          </Tarjeta>
          <div style={{ display: "flex", gap: 20 }}>
            <Columna en={tObl} titulo="Obligatoria" color={C.success} fondo={C.successTint} items={["Pleno y Salas de la SCJN", "Plenos Regionales", "Colegiados del Cuarto Circuito"]} />
            <Columna en={tOri} titulo="Solo orienta" color={C.muted} fondo="#f2f4f8" items={["Tesis aisladas", "Colegiados de otros circuitos"]} />
          </div>
        </div>
      </div>
    </Lienzo>
  );
};

const Nivel: React.FC<{ texto: string; i: number; en: number }> = ({ texto, i, en }) => {
  const p = useEntrada(en, 14);
  const w = 300 + i * 110;
  return (
    <div style={{ width: w, opacity: p, transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`, background: i === 3 ? C.primary : [C.primaryDeep, "#2c0e9e", "#3f19c2"][i], color: C.white, borderRadius: 18, padding: "22px 0", textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 32, boxShadow: i === 3 ? "0 20px 50px rgba(101,58,255,0.4)" : undefined }}>
      {texto}
    </div>
  );
};

const Columna: React.FC<{ en: number; titulo: string; color: string; fondo: string; items: string[] }> = ({ en, titulo, color, fondo, items }) => {
  const p = useEntrada(en, 14);
  return (
    <div style={{ ...aparece(p, 30), flex: 1, background: fondo, borderRadius: 24, padding: "22px 26px", display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 30, color }}>{titulo}</div>
      {items.map((it) => <div key={it} style={{ fontFamily: sans, fontWeight: 600, fontSize: 25, color: C.ink2 }}>· {it}</div>)}
    </div>
  );
};
