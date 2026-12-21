import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { aparece, clamp, useEntrada } from "../anim";
import { C, SAFE } from "../brand";
import { mono, sans } from "../fonts";
import { useMomento } from "../sync";
import type { Cita, Palabra } from "../types";
import { CitaCard } from "./Chat";

const ROJO = "#d62f2f";
const ROJO_TINT = "#fff2f0";

export type LadoWeb = { etiqueta?: string; respuesta: string; cita?: Cita; alerta?: string; sello?: string };
export type LadoConsulto = { etiqueta?: string; respuesta: string; cita?: Cita };
/** Palabras de la voz que disparan cada momento (opcional; si no, se reparte por tiempo). */
export type ClavesComparacion = { web?: string; alerta?: string; consulto?: string };

/**
 * Misma pregunta, dos respuestas apiladas (formato vertical):
 * arriba la IA con búsqueda web (cita una tesis real... que no sirve), abajo la IA con Consulto.
 */
export const Comparacion: React.FC<{
  pregunta: string; web: LadoWeb; consulto: LadoConsulto; claves?: ClavesComparacion;
  words: Palabra[]; durationInFrames: number;
}> = ({ pregunta, web, consulto, claves = {}, words, durationInFrames: D }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // sin clave, una palabra que nunca aparece y se usa el respaldo por tiempo
  const tWeb = useMomento(words, claves.web || "zqxjzqxj", Math.round(D * 0.12));
  const tAlerta = useMomento(words, claves.alerta || "zqxjzqxj", Math.round(D * 0.38));
  const tConsulto = useMomento(words, claves.consulto || "zqxjzqxj", Math.round(D * 0.55));

  const preg = useEntrada(0, 16);
  const cardWeb = useEntrada(tWeb, 16);
  const citaWeb = useEntrada(tWeb + Math.round(0.9 * fps), 15);
  const alerta = useEntrada(tAlerta, 11);
  const cardCon = useEntrada(tConsulto, 16);

  const nResp = Math.round(interpolate(frame, [tWeb + 6, tWeb + 6 + Math.round(0.9 * fps)], [0, web.respuesta.length], clamp));
  const nCon = Math.round(interpolate(frame, [tConsulto + 8, tConsulto + 8 + Math.round(1.1 * fps)], [0, consulto.respuesta.length], clamp));
  const atenua = interpolate(cardCon, [0, 1], [1, 0.62]);

  return (
    <AbsoluteFill style={{ padding: `${SAFE.top}px 56px 0`, gap: 18 }}>
      {/* la pregunta */}
      <div style={{ ...aparece(preg, 30), display: "flex", flexDirection: "column", gap: 10 }}>
        <span style={{ fontFamily: sans, fontWeight: 700, fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: C.primary }}>
          Misma pregunta
        </span>
        <div style={{ alignSelf: "flex-start", background: C.primaryTint, color: C.ink, borderRadius: "30px 30px 30px 8px", padding: "18px 26px", fontFamily: sans, fontSize: 36, fontWeight: 500, lineHeight: 1.28 }}>
          {pregunta}
        </div>
      </div>

      {/* IA con búsqueda web */}
      <div
        style={{
          ...aparece(cardWeb, 60), opacity: Math.min(cardWeb, 1) * atenua, position: "relative",
          background: C.white, borderRadius: 34, border: `2px solid ${frame >= tAlerta ? "#f5c2bd" : C.line}`,
          boxShadow: "0 24px 60px rgba(17,4,66,0.10)", padding: "22px 28px", display: "flex", flexDirection: "column", gap: 14,
        }}
      >
        <Cabecera texto={web.etiqueta ?? "IA con búsqueda web"} />
        <div style={{ fontFamily: sans, fontSize: 32, lineHeight: 1.35, color: C.ink2 }}>{web.respuesta.slice(0, nResp)}</div>
        {web.cita && (
          <div style={{ ...aparece(citaWeb, 30), background: C.paper, border: `2px solid ${C.line}`, borderRadius: 22, padding: "14px 20px", display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontFamily: mono, fontSize: 22, color: C.muted }}>
              {web.cita.tipo} · {web.cita.fuente}{web.cita.registro ? ` · Reg. ${web.cita.registro}` : ""}
            </span>
            <span style={{ fontFamily: sans, fontWeight: 700, fontSize: 26, lineHeight: 1.28, color: C.ink, textTransform: "uppercase" }}>
              {web.cita.rubro.length > 110 ? web.cita.rubro.slice(0, 107).trimEnd().replace(/[.,;:]+$/, "") + "…" : web.cita.rubro}
            </span>
          </div>
        )}
        {web.alerta && frame >= tAlerta - 2 && (
          <div style={{ ...aparece(alerta, 24), display: "flex", alignItems: "center", gap: 14, background: ROJO_TINT, color: ROJO, borderRadius: 16, padding: "12px 18px", fontFamily: sans, fontWeight: 700, fontSize: 28, lineHeight: 1.25 }}>
            <span style={{ width: 38, height: 38, borderRadius: 19, background: ROJO, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, flexShrink: 0 }}>!</span>
            {web.alerta}
          </div>
        )}
        {web.sello && frame >= tAlerta - 2 && <Sello texto={web.sello} p={alerta} />}
      </div>

      {/* IA con Consulto */}
      {frame >= tConsulto - 2 && (
        <div
          style={{
            ...aparece(cardCon, 70), background: C.white, borderRadius: 34, border: `3px solid ${C.primarySoft}`,
            boxShadow: "0 30px 80px rgba(101,58,255,0.20)", padding: "22px 28px", display: "flex", flexDirection: "column", gap: 14,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Cabecera texto={consulto.etiqueta ?? "IA con Consulto"} color={C.primary} />
            <span style={{ display: "flex", alignItems: "center", gap: 10, background: C.successTint, color: C.success, padding: "6px 16px", borderRadius: 99, fontFamily: sans, fontWeight: 600, fontSize: 24 }}>
              <span style={{ width: 11, height: 11, borderRadius: 6, background: C.success }} /> fuentes oficiales
            </span>
          </div>
          <div style={{ fontFamily: sans, fontSize: 32, lineHeight: 1.35, color: C.ink2 }}>{consulto.respuesta.slice(0, nCon)}</div>
          {consulto.cita && <CitaCard cita={consulto.cita} delay={tConsulto + Math.round(1.2 * fps)} compacto />}
        </div>
      )}
    </AbsoluteFill>
  );
};

const Cabecera: React.FC<{ texto: string; color?: string }> = ({ texto, color = C.muted }) => (
  <span style={{ fontFamily: sans, fontWeight: 700, fontSize: 26, letterSpacing: 3, textTransform: "uppercase", color }}>{texto}</span>
);

/** Sello rojo que "cae" sobre la tarjeta de la web. */
const Sello: React.FC<{ texto: string; p: number }> = ({ texto, p }) => (
  <div
    style={{
      position: "absolute", top: -30, right: 14, opacity: p,
      transform: `rotate(-8deg) scale(${interpolate(p, [0, 1], [1.8, 1])})`,
      border: `5px solid ${ROJO}`, color: ROJO, borderRadius: 14, padding: "6px 18px",
      fontFamily: sans, fontWeight: 800, fontSize: 30, letterSpacing: 4, textTransform: "uppercase", background: C.white,
    }}
  >
    {texto}
  </div>
);
