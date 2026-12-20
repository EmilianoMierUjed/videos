import { useVideoConfig } from "remotion";
import { aparece, useEntrada } from "../anim";
import { C } from "../brand";
import { mono, sans, serif } from "../fonts";
import { momentos, useMomento } from "../sync";
import type { Palabra } from "../types";
import { Kicker, Lienzo, Tarjeta, Titulo } from "./ui";

const PUNTOS = [
  { clave: "link", titulo: "Cada cita con su link oficial", det: "scjn.gob.mx · diputados.gob.mx · oas.org" },
  { clave: "dice", titulo: "Si no está, lo dice", det: "No completa lo que la base no tiene" },
  { clave: "lectura", titulo: "Solo lectura", det: "Por HTTPS. No toca tus archivos" },
  { clave: "semana", titulo: "Actualización semanal", det: "Tesis, sentencias, leyes y grafo" },
];

export const Verificable: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const { fps } = useVideoConfig();
  const en = momentos(words, fps, PUNTOS.map((p) => p.clave), (i) => 30 + i * 60);
  const tCrit = useMomento(words, "potencia", 380);
  const crit = useEntrada(tCrit);
  return (
    <Lienzo style={{ gap: 44 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Kicker>Una respuesta que puedes comprobar</Kicker>
        <Titulo>Respuestas útiles solo si puedes verificarlas</Titulo>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
        {PUNTOS.map((p, i) => (
          <Tarjeta key={p.clave} en={en[i]} style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <span style={{ width: 64, height: 64, borderRadius: 32, background: C.successTint, color: C.success, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 800, fontSize: 34, flexShrink: 0 }}>✓</span>
            <div>
              <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 36, color: C.ink }}>{p.titulo}</div>
              <div style={{ fontFamily: mono, fontSize: 22, color: C.muted, marginTop: 4 }}>{p.det}</div>
            </div>
          </Tarjeta>
        ))}
      </div>
      <div style={{ ...aparece(crit, 20), textAlign: "center", fontFamily: serif, fontSize: 48, color: C.ink }}>
        No reemplaza tu criterio profesional. <span style={{ color: C.primary, fontStyle: "italic" }}>Lo potencia.</span>
      </div>
    </Lienzo>
  );
};
