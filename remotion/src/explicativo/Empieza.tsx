import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { aparece, clamp, useEntrada } from "../anim";
import { C, DATOS } from "../brand";
import { Fondo } from "../components/Fondo";
import { Logo } from "../components/Logo";
import { mono, sans, serif } from "../fonts";
import { momentos, useMomento } from "../sync";
import type { Palabra } from "../types";
import { Chip, Kicker, Lienzo, Tarjeta, Titulo } from "./ui";

const PASOS = [
  { clave: "cuenta", titulo: "Crea tu cuenta", det: "Con Google, en un clic" },
  { clave: "instale", titulo: "Pídele a tu asistente que se instale", det: "Él solo se configura" },
  { clave: "preguntas", titulo: "Pregunta como siempre", det: "Como le preguntarías a un pasante" },
];

export const Empieza: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const { fps } = useVideoConfig();
  const f = useCurrentFrame();
  const en = momentos(words, fps, PASOS.map((p) => p.clave), (i) => 20 + i * 40);
  const tClaude = useMomento(words, "claude", 160);
  const tGratis = useMomento(words, "doscientas", 260);
  const tPrecio = useMomento(words, "trescientos", 320);
  const tFin = useMomento(words, "fuentes", 420, 1, 8);
  const fin = interpolate(f, [tFin, tFin + 12], [0, 1], clamp);
  const a = useEntrada(tFin + 4);
  const b = useEntrada(tFin + 14);
  const c = useEntrada(tFin + 26, 12);
  return (
    <>
      <Lienzo style={{ gap: 34, opacity: 1 - fin }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Kicker>Empieza en un minuto</Kicker>
          <Titulo>Funciona con el asistente que ya usas</Titulo>
        </div>
        <div style={{ display: "flex", gap: 22 }}>
          {PASOS.map((p, i) => (
            <Tarjeta key={p.clave} en={en[i]} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontFamily: mono, fontSize: 22, color: C.primary }}>{i + 1}</div>
              <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 32, color: C.ink, lineHeight: 1.2 }}>{p.titulo}</div>
              <div style={{ fontFamily: sans, fontSize: 24, color: C.muted }}>{p.det}</div>
            </Tarjeta>
          ))}
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Chip en={tClaude} tono="verde" size={26}>Claude · incluso gratis</Chip>
          {["ChatGPT", "Claude Code", "Cursor", "Codex", "opencode"].map((x, i) => <Chip key={x} en={tClaude + 8 + i * 3} tono="gris" size={26}>{x}</Chip>)}
        </div>
        <div style={{ display: "flex", gap: 22 }}>
          <Tarjeta en={tGratis} style={{ flex: 1, background: C.successTint, border: "none" }}>
            <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 44, color: C.success }}>200 búsquedas gratis</div>
            <div style={{ fontFamily: sans, fontSize: 24, color: C.ink2 }}>Sin tarjeta. Alcanzan para 25 a 50 investigaciones completas.</div>
          </Tarjeta>
          <Tarjeta en={tPrecio} style={{ flex: 1 }}>
            <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 44, color: C.primary }}>{DATOS.precio}</div>
            <div style={{ fontFamily: sans, fontSize: 24, color: C.ink2 }}>Consultas ilimitadas. Un solo plan.</div>
          </Tarjeta>
        </div>
      </Lienzo>
      {/* cierre oscuro */}
      <AbsoluteFill style={{ opacity: fin }}>
        <Fondo oscuro />
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 36, textAlign: "center" }}>
          <div style={aparece(a)}><Logo size={64} color={C.white} /></div>
          <div style={{ ...aparece(b), fontFamily: serif, fontWeight: 600, fontSize: 78, color: C.white, lineHeight: 1.1 }}>
            Fuentes jurídicas verificables,<br />en el asistente que ya usas.
          </div>
          <div style={{ opacity: c, transform: `scale(${interpolate(c, [0, 1], [0.7, 1]) * (1 + Math.sin(f / 7) * 0.015 * c)})`, background: C.white, color: C.primary, borderRadius: 999, padding: "26px 64px", fontFamily: sans, fontWeight: 800, fontSize: 52, boxShadow: "0 30px 80px rgba(221,89,255,0.45)" }}>
            Empieza gratis en {DATOS.url}
          </div>
          <div style={{ ...aparece(c), fontFamily: mono, fontSize: 28, color: "rgba(255,255,255,0.8)" }}>{DATOS.gratis}</div>
        </AbsoluteFill>
      </AbsoluteFill>
    </>
  );
};
