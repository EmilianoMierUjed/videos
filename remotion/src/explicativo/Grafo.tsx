import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { aparece, clamp, useEntrada } from "../anim";
import { C } from "../brand";
import { mono, sans } from "../fonts";
import { momentos, useMomento } from "../sync";
import type { Palabra } from "../types";
import { Contador, Kicker, Titulo } from "./ui";

// Relaciones REALES de la tesis 2018429 en el grafo de Consulto (tabla aristas).
type Nodo = { id: string; label: string; sub: string; x: number; y: number; grupo: number; rel: string; color: string };
const W = 1150, H = 640, CX = 500, CY = 290;
const NODOS: Nodo[] = [
  { id: "a17", label: "Art. 17", sub: "Constitución", x: 30, y: 40, grupo: 0, rel: "interpreta", color: C.primary },
  { id: "a20", label: "Art. 20", sub: "Constitución", x: 0, y: 240, grupo: 0, rel: "interpreta", color: C.primary },
  { id: "a461", label: "Art. 461", sub: "CNPP", x: 40, y: 440, grupo: 0, rel: "interpreta", color: C.primary },
  { id: "ct", label: "CT 311/2017", sub: "sentencia de origen", x: 300, y: 500, grupo: 1, rel: "deriva de", color: C.ink2 },
  { id: "ad", label: "AD 50/2018", sub: "sentencia de origen", x: 560, y: 500, grupo: 1, rel: "deriva de", color: C.ink2 },
  { id: "cadh", label: "CADH 8.2 h)", sub: "Convención Americana", x: 870, y: 0, grupo: 2, rel: "invoca tratado", color: "#a326c7" },
  { id: "pidcp", label: "PIDCP 14.2", sub: "Pacto Internacional", x: 900, y: 150, grupo: 2, rel: "invoca tratado", color: "#a326c7" },
  { id: "moh", label: "Mohamed vs. Argentina", sub: "Corte IDH", x: 880, y: 300, grupo: 2, rel: "caso Corte IDH", color: "#a326c7" },
  { id: "lia", label: "Liakat Ali Alibux vs. Surinam", sub: "Corte IDH", x: 850, y: 460, grupo: 2, rel: "caso Corte IDH", color: "#a326c7" },
];

const STATS = [
  { clave: "interpreta", valor: 141855, label: "tesis → artículo de ley" },
  { clave: "nació", valor: 70225, label: "tesis → sentencia de origen" },
  { clave: "votó", valor: 10113, label: "votos particulares y concurrentes" },
  { clave: "vigencia", valor: 6683, label: "relaciones de superación" },
];

export const Grafo: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const { fps } = useVideoConfig();
  const f = useCurrentFrame();
  const grupos = momentos(words, fps, ["artículos", "sentencia", "tratados"], (i) => 40 + i * 60);
  const stats = momentos(words, fps, STATS.map((s) => s.clave), (i) => 60 + i * 60);
  const tEvid = useMomento(words, "evidencia", 400);
  const centro = useEntrada(4, 14);
  const evid = useEntrada(tEvid);
  return (
    <div style={{ position: "absolute", inset: 0, padding: "120px 105px 0" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <Kicker>El grafo de relaciones</Kicker>
        <Titulo size={54}>Cada tesis, conectada con todo lo que la rodea</Titulo>
      </div>
      <div style={{ display: "flex", gap: 40, marginTop: 24 }}>
        {/* red */}
        <div style={{ position: "relative", width: W, height: H, flexShrink: 0 }}>
          <Fondo f={f} />
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            {NODOS.map((n) => {
              const t0 = grupos[n.grupo];
              const p = interpolate(f, [t0, t0 + 16], [0, 1], clamp);
              const x2 = CX + (n.x + 110 - CX) * p;
              const y2 = CY + (n.y + 45 - CY) * p;
              return <line key={n.id} x1={CX} y1={CY} x2={x2} y2={y2} stroke={n.color} strokeOpacity={0.45} strokeWidth={3} strokeDasharray={n.grupo === 2 ? "10 8" : undefined} />;
            })}
          </svg>
          {NODOS.map((n) => <NodoUI key={n.id} n={n} en={grupos[n.grupo] + 10} />)}
          {/* nodo central */}
          <div style={{ position: "absolute", left: CX - 190, top: CY - 80, width: 380, opacity: centro, transform: `scale(${interpolate(centro, [0, 1], [0.7, 1])})`, background: C.primaryDeep, color: C.white, borderRadius: 24, padding: "20px 22px", textAlign: "center", boxShadow: "0 30px 80px rgba(101,58,255,0.45)" }}>
            <div style={{ fontFamily: mono, fontSize: 24, color: C.orchid }}>Jurisprudencia · Segundo Circuito</div>
            <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 40, marginTop: 6 }}>II.1o.P. J/7 (10a.)</div>
            <div style={{ fontFamily: sans, fontSize: 23, opacity: 0.75, marginTop: 4 }}>Recurso efectivo en la apelación penal</div>
          </div>
        </div>
        {/* cifras */}
        <div style={{ width: 470, display: "flex", flexDirection: "column", gap: 14 }}>
          {STATS.map((s, i) => {
            const p = interpolate(f, [stats[i], stats[i] + 12], [0, 1], clamp);
            return (
              <div key={s.label} style={{ opacity: p, transform: `translateX(${(1 - p) * 40}px)`, background: C.white, border: `2px solid ${C.line}`, borderRadius: 20, padding: "16px 22px" }}>
                <Contador valor={s.valor} en={stats[i]} style={{ fontFamily: sans, fontWeight: 800, fontSize: 42, color: C.primary, letterSpacing: -1 }} />
                <div style={{ fontFamily: sans, fontSize: 22, color: C.ink2, fontWeight: 600 }}>{s.label}</div>
              </div>
            );
          })}
          <div style={{ ...aparece(evid, 20), background: C.successTint, color: C.success, borderRadius: 20, padding: "16px 22px", fontFamily: sans, fontWeight: 700, fontSize: 24, lineHeight: 1.3 }}>
            ✓ Cada relación guarda su método y su evidencia. Ninguna la inventa un modelo de lenguaje.
          </div>
        </div>
      </div>
    </div>
  );
};

const NodoUI: React.FC<{ n: Nodo; en: number }> = ({ n, en }) => {
  const p = useEntrada(en, 14);
  return (
    <div style={{ position: "absolute", left: n.x, top: n.y, opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`, background: C.white, border: `2px solid ${n.color}33`, borderRadius: 18, padding: "12px 18px", boxShadow: "0 14px 30px rgba(17,4,66,0.1)", minWidth: 200, maxWidth: 280 }}>
      <div style={{ fontFamily: mono, fontSize: 18, color: n.color, textTransform: "uppercase", letterSpacing: 1 }}>{n.rel}</div>
      <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 30, color: C.ink }}>{n.label}</div>
      <div style={{ fontFamily: sans, fontSize: 21, color: C.muted }}>{n.sub}</div>
    </div>
  );
};

/** Red tenue de fondo: sugiere los 472 mil documentos. */
const Fondo: React.FC<{ f: number }> = ({ f }) => {
  const pts = Array.from({ length: 46 }, (_, i) => {
    const a = i * 2.39996;
    const r = 120 + ((i * 97) % 300);
    return { x: CX + Math.cos(a) * r * 1.5, y: CY + Math.sin(a) * r * 0.85 };
  });
  const o = interpolate(f, [0, 20], [0, 1], clamp);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.35 * o }}>
      {pts.map((p, i) => {
        const q = pts[(i * 7 + 3) % pts.length];
        return <line key={`l${i}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={C.primarySoft} strokeWidth={1.5} />;
      })}
      {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={4 + (i % 3)} fill={i % 4 ? C.primarySoft : "#f3c8ff"} />)}
    </svg>
  );
};
