// Estilo C: tipografía cinética. Cada palabra entra con golpe al ritmo de la voz, colores de Consulto.
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "../anim";
import { C } from "../brand";
import { anton, serif } from "../fonts";
import type { Palabra } from "../types";
import { Beats, type Beat, type EstiloProps, sacudida } from "./comun";

type Tok = {
  t: string; w: number; size: number; color?: string; fuente?: "serif";
  contar?: number; // cuenta de 0 a este número hasta la siguiente palabra
  romper?: boolean; tachar?: number; crecer?: boolean; apagar?: boolean; subrayar?: boolean;
};
type Fase = { desde: number; lineas: Tok[][] };

const GRAD = `linear-gradient(90deg, ${C.orchid}, ${C.sky})`;

const GUION: Record<string, Fase[]> = {
  carrera: [{
    desde: 0,
    lineas: [
      [{ t: "ELLA", w: 0, size: 160 }],
      [{ t: "DEJÓ", w: 1, size: 130 }, { t: "SU", w: 2, size: 130 }],
      [{ t: "CARRERA", w: 3, size: 250, color: C.orchid, tachar: 5 }],
      [{ t: "PARA", w: 4, size: 120 }, { t: "CUIDAR", w: 5, size: 120 }],
      [{ t: "LA", w: 6, size: 180 }, { t: "CASA", w: 7, size: 180, color: C.sky }],
    ],
  }],
  divorcio: [
    {
      desde: 0,
      lineas: [
        [{ t: "20", w: 0, size: 520, contar: 20, fuente: "serif" }],
        [{ t: "AÑOS", w: 1, size: 150 }],
        [{ t: "DESPUÉS", w: 2, size: 150, color: C.sky }],
      ],
    },
    { desde: 3, lineas: [[{ t: "SE", w: 3, size: 150 }], [{ t: "DIVORCIAN", w: 4, size: 190, color: C.orchid, romper: true }]] },
  ],
  todo: [
    {
      desde: 0,
      lineas: [
        [{ t: "ÉL", w: 0, size: 120 }, { t: "SE", w: 1, size: 120 }, { t: "QUEDA", w: 2, size: 120 }],
        [{ t: "CON", w: 3, size: 120 }],
        [{ t: "TODO", w: 4, size: 380, color: C.sky, crecer: true }],
        [{ t: "LO", w: 5, size: 120 }, { t: "QUE", w: 6, size: 120 }, { t: "GANÓ", w: 7, size: 120 }],
      ],
    },
    {
      desde: 8,
      lineas: [
        [{ t: "ELLA,", w: 8, size: 210, color: C.orchid }],
        [{ t: "CON", w: 9, size: 120 }],
        [{ t: "nada.", w: 10, size: 110, apagar: true, fuente: "serif" }],
      ],
    },
  ],
  corte: [
    { desde: 0, lineas: [[{ t: "¿ES", w: 0, size: 240 }], [{ t: "JUSTO?", w: 1, size: 300, color: C.orchid }]] },
    {
      desde: 2,
      lineas: [
        [{ t: "ESTO", w: 2, size: 120 }, { t: "LLEGÓ", w: 3, size: 120 }],
        [{ t: "HASTA", w: 4, size: 120 }, { t: "LA", w: 5, size: 120 }],
        [{ t: "Suprema", w: 6, size: 210, fuente: "serif" }],
        [{ t: "Corte", w: 7, size: 210, fuente: "serif", subrayar: true }],
      ],
    },
  ],
};

const frameDe = (words: Palabra[], w: number, fps: number) =>
  Math.max(0, Math.round(((words[w]?.startMs ?? 0) / 1000) * fps) - 3);

const Token: React.FC<{ tok: Tok; words: Palabra[] }> = ({ tok, words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t0 = frameDe(words, tok.w, fps);
  const p = spring({ frame: frame - t0, fps, config: { damping: 12, stiffness: 240, mass: 0.6 } });
  const visible = frame >= t0;
  const base: React.CSSProperties = {
    fontFamily: tok.fuente === "serif" ? serif : anton, fontStyle: tok.fuente === "serif" ? "italic" : "normal",
    fontWeight: tok.fuente === "serif" ? 700 : 400, fontSize: tok.size, lineHeight: tok.fuente === "serif" ? 1.05 : 1.02,
    color: tok.color ?? "#fff", position: "relative", display: "inline-block", whiteSpace: "nowrap",
    opacity: visible ? Math.min(1, p * 1.6) : 0,
    transform: `translateY(${(1 - p) * 40}px) scale(${interpolate(p, [0, 1], [1.5, 1])})`,
  };
  let texto: React.ReactNode = tok.t;
  if (tok.contar) {
    const t1 = frameDe(words, tok.w + 1, fps) + 6;
    texto = Math.round(interpolate(frame, [t0, t1], [1, tok.contar], clamp));
    Object.assign(base, { backgroundImage: GRAD, WebkitBackgroundClip: "text", color: "transparent", fontVariantNumeric: "tabular-nums" });
  }
  if (tok.fuente === "serif" && !tok.apagar) Object.assign(base, { backgroundImage: GRAD, WebkitBackgroundClip: "text", color: "transparent", padding: "0 0.08em" });
  if (tok.crecer) base.transform += ` scale(${interpolate(frame, [t0, t0 + 60], [1, 1.1], clamp)})`;
  if (tok.apagar) {
    const k = interpolate(frame, [t0 + 4, t0 + 30], [0, 1], clamp);
    Object.assign(base, { color: `rgba(255,255,255,${0.85 - 0.6 * k})`, letterSpacing: `${k * 0.25}em` });
  }
  if (tok.romper) {
    const tr = t0 + 12;
    const k = spring({ frame: frame - tr, fps, config: { damping: 14 } });
    const mitad = (arriba: boolean): React.CSSProperties => ({
      position: arriba ? "relative" : "absolute", left: 0, top: 0, display: "block",
      clipPath: arriba ? "polygon(0 0,100% 0,100% 46%,0 56%)" : "polygon(0 56%,100% 46%,100% 100%,0 100%)",
      transform: `translate(${(arriba ? -1 : 1) * k * 18}px, ${(arriba ? -1 : 1) * k * 16}px) rotate(${(arriba ? -1 : 1) * k * 1.5}deg)`,
    });
    texto = (
      <>
        <span style={mitad(true)}>{tok.t}</span>
        <span style={mitad(false)}>{tok.t}</span>
      </>
    );
  }
  return (
    <span style={base}>
      {texto}
      {tok.tachar !== undefined && (
        <span
          style={{
            position: "absolute", left: "-4%", top: "50%", height: tok.size * 0.09, background: "#fff", borderRadius: 8, rotate: "-4deg",
            width: `${interpolate(frame, [frameDe(words, tok.tachar, fps), frameDe(words, tok.tachar, fps) + 8], [0, 108], clamp)}%`,
          }}
        />
      )}
      {tok.subrayar && (
        <span
          style={{
            position: "absolute", left: "4%", bottom: -6, height: 14, borderRadius: 8, background: GRAD,
            width: `${interpolate(frame, [t0 + 6, t0 + 18], [0, 92], clamp)}%`,
          }}
        />
      )}
    </span>
  );
};

const Escena: React.FC<{ fases: Fase[]; words: Palabra[]; dur: number }> = ({ fases, words, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      {fases.map((f, i) => {
        const ini = i === 0 ? 0 : frameDe(words, f.desde, fps);
        const fin = fases[i + 1] ? frameDe(words, fases[i + 1].desde, fps) : dur + 30;
        if (frame < ini - 1 || frame > fin + 10) return null;
        const sale = interpolate(frame, [fin - 2, fin + 8], [0, 1], clamp);
        const zoom = interpolate(frame, [ini, fin], [1, 1.06], clamp);
        return (
          <AbsoluteFill
            key={i}
            style={{
              alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 22, padding: "0 70px",
              opacity: 1 - sale, transform: `translateY(${-sale * 260}px) scale(${zoom})`, filter: sale > 0 ? `blur(${sale * 10}px)` : undefined,
            }}
          >
            {f.lineas.map((l, k) => (
              <div key={k} style={{ display: "flex", gap: "0 0.22em", justifyContent: "center", alignItems: "baseline", fontSize: l[0].size }}>
                {l.map((tok, j) => <Token key={j} tok={tok} words={words} />)}
              </div>
            ))}
          </AbsoluteFill>
        );
      })}
    </>
  );
};

const Fondo: React.FC = () => {
  const frame = useCurrentFrame();
  const x = 50 + Math.sin(frame / 40) * 18;
  const y = 45 + Math.cos(frame / 55) * 12;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}% ${y}%, ${C.primary}88 0%, ${C.primaryDeep}66 35%, transparent 70%)` }} />
      <AbsoluteFill
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)",
          backgroundSize: "90px 90px", maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />
    </AbsoluteFill>
  );
};

export const EstiloTipo: React.FC<EstiloProps> = ({ reel }) => {
  if (!reel) return null;
  const render = ({ e, dur }: Beat) => <Golpe e={e} dur={dur} />;
  return (
    <AbsoluteFill>
      <Fondo />
      <Beats reel={reel} render={render} />
    </AbsoluteFill>
  );
};

/** Sacude la escena en los momentos fuertes (DIVORCIAN, Corte). */
const Golpe: React.FC<{ e: Beat["e"]; dur: number }> = ({ e, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fuerte = e.id === "divorcio" ? 4 : e.id === "corte" ? 7 : -1;
  const s = fuerte >= 0 ? sacudida(frame, frameDe(e.words, fuerte, fps) + (e.id === "divorcio" ? 14 : 4), 12) : { x: 0, y: 0 };
  const flash = e.id === "corte" ? interpolate(frame, [frameDe(e.words, 7, fps) + 2, frameDe(e.words, 7, fps) + 10], [0.35, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${s.x}px, ${s.y}px)` }}>
      <Escena fases={GUION[e.id ?? "carrera"]} words={e.words} dur={dur} />
      {flash > 0 && frame >= frameDe(e.words, 7, fps) + 2 && <AbsoluteFill style={{ background: C.orchid, opacity: flash, mixBlendMode: "screen" }} />}
    </AbsoluteFill>
  );
};
