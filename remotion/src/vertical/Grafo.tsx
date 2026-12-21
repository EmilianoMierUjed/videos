import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { aparece, clamp, useEntrada } from "../anim";
import { C } from "../brand";
import { Contador } from "../explicativo/ui";
import { mono, sans } from "../fonts";
import { momentos, useMomento } from "../sync";
import type { Palabra } from "../types";
import { Columna, Encabezado } from "./ui";

// Relaciones REALES de la tesis 2018429 en el grafo de Consulto (mismos nodos que el explicativo).
type Nodo = { id: string; label: string; sub: string; x: number; y: number; grupo: number; rel: string; color: string };
const W = 940, H = 500, CX = 470, CY = 250, NW = 260;
const NODOS: Nodo[] = [
  { id: "a17", label: "Art. 17", sub: "Constitución", x: 0, y: 0, grupo: 0, rel: "interpreta", color: C.primary },
  { id: "a20", label: "Art. 20", sub: "Constitución", x: 340, y: 0, grupo: 0, rel: "interpreta", color: C.primary },
  { id: "a461", label: "Art. 461", sub: "CNPP", x: 680, y: 0, grupo: 0, rel: "interpreta", color: C.primary },
  { id: "cadh", label: "CADH 8.2 h)", sub: "Conv. Americana", x: 0, y: 200, grupo: 2, rel: "invoca", color: "#a326c7" },
  { id: "pidcp", label: "PIDCP 14.2", sub: "Pacto ONU", x: 680, y: 200, grupo: 2, rel: "invoca", color: "#a326c7" },
  { id: "ct", label: "CT 311/2017", sub: "sentencia de origen", x: 90, y: 400, grupo: 1, rel: "deriva de", color: C.ink2 },
  { id: "ad", label: "AD 50/2018", sub: "sentencia de origen", x: 590, y: 400, grupo: 1, rel: "deriva de", color: C.ink2 },
];

const STATS = [
  { clave: "interpreta", valor: 141855, label: "tesis → artículo" },
  { clave: "nació", valor: 70225, label: "tesis → sentencia" },
  { clave: "votó", valor: 10113, label: "votos particulares" },
  { clave: "vigencia", valor: 6683, label: "superaciones" },
];

export const Grafo: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const { fps } = useVideoConfig();
  const f = useCurrentFrame();
  const grupos = momentos(words, fps, ["artículos", "sentencia", "tratados"], (i) => 20 + i * 40);
  const stats = momentos(words, fps, STATS.map((s) => s.clave), (i) => 30 + i * 40);
  const tEvid = useMomento(words, "evidencia", 220);
  const centro = useEntrada(4, 14);
  const evid = useEntrada(tEvid);
  return (
    <Columna gap={22}>
      <Encabezado kicker="El grafo · 298,963 relaciones" titulo="Cada tesis, conectada con lo que la rodea" size={60} />
      <div style={{ position: "relative", width: W, height: H, flexShrink: 0, marginTop: 6 }}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {NODOS.map((n) => {
            const t0 = grupos[n.grupo];
            const p = interpolate(f, [t0, t0 + 14], [0, 1], clamp);
            const x2 = CX + (n.x + NW / 2 - CX) * p;
            const y2 = CY + (n.y + 48 - CY) * p;
            return <line key={n.id} x1={CX} y1={CY} x2={x2} y2={y2} stroke={n.color} strokeOpacity={0.45} strokeWidth={3} strokeDasharray={n.grupo === 2 ? "10 8" : undefined} />;
          })}
        </svg>
        {NODOS.map((n) => <NodoUI key={n.id} n={n} en={grupos[n.grupo] + 8} />)}
        <div style={{ position: "absolute", left: CX - 185, top: CY - 75, width: 370, opacity: centro, transform: `scale(${interpolate(centro, [0, 1], [0.7, 1])})`, background: C.primaryDeep, color: C.white, borderRadius: 24, padding: "18px 20px", textAlign: "center", boxShadow: "0 30px 80px rgba(101,58,255,0.45)" }}>
          <div style={{ fontFamily: mono, fontSize: 21, color: C.orchid }}>Jurisprudencia · 2o. Circuito</div>
          <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 38, marginTop: 4 }}>II.1o.P. J/7 (10a.)</div>
          <div style={{ fontFamily: sans, fontSize: 22, opacity: 0.75, marginTop: 2 }}>Recurso efectivo en apelación penal</div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {STATS.map((s, i) => {
          const p = interpolate(f, [stats[i], stats[i] + 12], [0, 1], clamp);
          return (
            <div key={s.label} style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px)`, background: C.white, border: `2px solid ${C.line}`, borderRadius: 20, padding: "12px 22px" }}>
              <Contador valor={s.valor} en={stats[i]} style={{ fontFamily: sans, fontWeight: 800, fontSize: 46, color: C.primary, letterSpacing: -1 }} />
              <div style={{ fontFamily: sans, fontSize: 25, color: C.ink2, fontWeight: 600 }}>{s.label}</div>
            </div>
          );
        })}
      </div>
      <div style={{ ...aparece(evid, 20), background: C.successTint, color: C.success, borderRadius: 20, padding: "14px 22px", fontFamily: sans, fontWeight: 700, fontSize: 27, lineHeight: 1.3 }}>
        ✓ Cada relación guarda su evidencia. Ninguna la inventa un modelo de lenguaje.
      </div>
    </Columna>
  );
};

const NodoUI: React.FC<{ n: Nodo; en: number }> = ({ n, en }) => {
  const p = useEntrada(en, 14);
  return (
    <div style={{ position: "absolute", left: n.x, top: n.y, width: NW, boxSizing: "border-box", opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`, background: C.white, border: `2px solid ${n.color}33`, borderRadius: 18, padding: "10px 16px", boxShadow: "0 14px 30px rgba(17,4,66,0.1)" }}>
      <div style={{ fontFamily: mono, fontSize: 18, color: n.color, textTransform: "uppercase", letterSpacing: 1 }}>{n.rel}</div>
      <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 30, color: C.ink }}>{n.label}</div>
      <div style={{ fontFamily: sans, fontSize: 21, color: C.muted }}>{n.sub}</div>
    </div>
  );
};
