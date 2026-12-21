import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { aparece, clamp, useEntrada } from "../anim";
import { C, SAFE } from "../brand";
import { mono, sans } from "../fonts";
import type { Cita } from "../types";

/**
 * Conversación genérica con un asistente de IA que tiene Consulto conectado:
 * la pregunta se escribe, aparece "Buscando en Consulto", luego la respuesta y las citas.
 */
export const Chat: React.FC<{ pregunta: string; respuesta: string; citas?: Cita[]; durationInFrames: number }> = ({
  pregunta, respuesta, citas = [], durationInFrames: D,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const card = useEntrada(0, 16);

  // reparto del tiempo de la escena
  const tPreg = Math.min(Math.round(D * 0.28), Math.round(2.2 * fps));
  const tBusca = tPreg + Math.round(0.35 * fps);
  const tResp = tBusca + Math.round(0.9 * fps);
  const tCitas = tResp + Math.round(Math.min(D * 0.2, 1.4 * fps));

  const nPreg = Math.round(interpolate(frame, [6, tPreg], [0, pregunta.length], clamp));
  const nResp = Math.round(interpolate(frame, [tResp, tCitas], [0, respuesta.length], clamp));
  const buscando = frame >= tBusca && frame < tResp;
  const busca = useEntrada(tBusca, 20);

  return (
    <AbsoluteFill style={{ padding: `${SAFE.top + 10}px 56px 0`, alignItems: "center" }}>
      <div
        style={{
          ...aparece(card, 80), width: "100%", maxHeight: 1060, overflow: "hidden", background: C.white,
          borderRadius: 44, border: `2px solid ${C.line}`, boxShadow: "0 40px 90px rgba(17,4,66,0.14)",
          padding: "30px 38px 38px", display: "flex", flexDirection: "column", gap: 26,
        }}
      >
        {/* barra superior */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: sans, fontSize: 28, color: C.muted }}>
          <span style={{ fontWeight: 600 }}>Tu asistente de IA</span>
          <span style={{ display: "flex", alignItems: "center", gap: 10, background: C.successTint, color: C.success, padding: "8px 18px", borderRadius: 99, fontWeight: 600 }}>
            <span style={{ width: 12, height: 12, borderRadius: 6, background: C.success }} /> Consulto conectado
          </span>
        </div>

        {/* pregunta del usuario */}
        <div style={{ alignSelf: "flex-end", maxWidth: "88%", background: C.primaryTint, color: C.ink, borderRadius: "34px 34px 8px 34px", padding: "24px 30px", fontFamily: sans, fontSize: 44, fontWeight: 500, lineHeight: 1.3 }}>
          {pregunta.slice(0, nPreg)}
          {nPreg < pregunta.length && <Cursor />}
        </div>

        {/* estado de búsqueda */}
        {frame >= tBusca && (
          <div style={{ ...aparece(busca, 20), display: "flex", alignItems: "center", gap: 16, fontFamily: mono, fontSize: 28, color: C.primary }}>
            <Spinner activo={buscando} />
            {buscando ? "Buscando en Consulto…" : "Consulto · fuentes oficiales"}
          </div>
        )}

        {/* respuesta */}
        {frame >= tResp && (
          <div style={{ fontFamily: sans, fontSize: 42, lineHeight: 1.38, color: C.ink2 }}>
            {respuesta.slice(0, nResp)}
          </div>
        )}

        {/* citas */}
        {citas.slice(0, 2).map((c, i) => (
          <CitaCard key={i} cita={c} delay={tCitas + i * Math.round(0.35 * fps)} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Cursor = () => {
  const f = useCurrentFrame();
  return <span style={{ display: "inline-block", width: 4, height: 44, marginLeft: 4, verticalAlign: "middle", background: C.primary, opacity: Math.floor(f / 8) % 2 ? 0 : 1 }} />;
};

const Spinner: React.FC<{ activo: boolean }> = ({ activo }) => {
  const f = useCurrentFrame();
  if (!activo) return <span style={{ fontSize: 30 }}>✓</span>;
  return (
    <span style={{ width: 30, height: 30, borderRadius: 15, border: `4px solid ${C.primarySoft}`, borderTopColor: C.primary, transform: `rotate(${f * 18}deg)`, display: "inline-block" }} />
  );
};

export const CitaCard: React.FC<{ cita: Cita; delay: number; compacto?: boolean }> = ({ cita, delay, compacto = false }) => {
  const p = useEntrada(delay, 15);
  const k = compacto ? 0.82 : 1;
  const max = compacto ? 96 : 120;
  const obligatoria = /jurisprudencia/i.test(cita.tipo);
  return (
    <div style={{ ...aparece(p, 50), border: `2px solid ${obligatoria ? C.primarySoft : C.line}`, background: obligatoria ? "#fbfaff" : C.paper, borderRadius: 26, padding: compacto ? "16px 22px" : "22px 26px", display: "flex", flexDirection: "column", gap: compacto ? 8 : 12 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <span style={{ fontFamily: sans, fontWeight: 700, fontSize: 24 * k, letterSpacing: 1.5, textTransform: "uppercase", color: obligatoria ? C.white : C.primary, background: obligatoria ? C.primary : C.primaryTint, padding: "6px 14px", borderRadius: 10 }}>
          {cita.tipo}
        </span>
        {cita.registro && <span style={{ fontFamily: mono, fontSize: 26 * k, color: C.muted }}>Registro digital {cita.registro}</span>}
      </div>
      <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 33 * k, lineHeight: 1.3, color: C.ink, textTransform: "uppercase" }}>
        {cita.rubro.length > max ? cita.rubro.slice(0, max - 3).trimEnd().replace(/[.,;:]+$/, "") + "…" : cita.rubro}
      </div>
      {(cita.fuente || cita.url) && (
        <div style={{ fontFamily: mono, fontSize: 24 * k, color: C.primary }}>
          {cita.fuente ? `${cita.fuente} · ` : ""}{cita.url ? "🔗 " + cita.url.replace(/^https?:\/\//, "").slice(0, 34) + "…" : ""}
        </div>
      )}
    </div>
  );
};
