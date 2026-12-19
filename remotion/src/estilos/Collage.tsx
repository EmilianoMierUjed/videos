// Estilo B: collage documental. Recortes de papel, cinta, siluetas de trama, marcador rojo y sellos.
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "../anim";
import { anton, maquina, marcador } from "../fonts";
import { useMomento } from "../sync";
import type { Palabra } from "../types";
import { azar, Beats, type Beat, type EstiloProps, palabrasAbsolutas, sacudida, usePagina } from "./comun";
import { Corte, FiltrosPapel, Persona } from "./ilustraciones";

const R = "url(#rasgado)";
const ROJO = "#e0312b";
const CREMA = "#ece3cf";
const NEGRO = "#1d1b19";
const SOMBRA = "drop-shadow(0 14px 22px rgba(0,0,0,.55))";

const useSlam = (desde: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - desde, fps, config: { damping: 13, stiffness: 220, mass: 0.6 } });
};

/** Hoja rasgada que entra deslizándose. */
const Hoja: React.FC<{
  x: number; y: number; w: number; h?: number; rot?: number; desde?: number; color?: string; de?: "izq" | "der" | "abajo";
  children?: React.ReactNode; cinta?: boolean;
}> = ({ x, y, w, h, rot = 0, desde = 0, color = CREMA, de = "abajo", children, cinta = true }) => {
  const p = useSlam(desde);
  const dx = de === "izq" ? -900 : de === "der" ? 900 : 0;
  const dy = de === "abajo" ? 700 : 0;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, width: w, height: h, filter: SOMBRA, opacity: p > 0.01 ? 1 : 0,
        transform: `translate(${(1 - p) * dx}px, ${(1 - p) * dy}px) rotate(${rot + (1 - p) * 8}deg)`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, background: color, filter: R }} />
      <div style={{ position: "relative", height: "100%" }}>{children}</div>
      {cinta && (
        <>
          <Cinta x={-30} y={-26} rot={-28} />
          <Cinta x={w - 110} y={-22} rot={24} />
        </>
      )}
    </div>
  );
};

const Cinta: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 140, height: 46, background: "rgba(236,222,170,.78)", rotate: `${rot}deg`, filter: R, boxShadow: "0 2px 6px rgba(0,0,0,.2)" }} />
);

/** Trazo de marcador rojo que se dibuja (pathLength=1). */
const Trazo: React.FC<{ d: string; desde: number; dura?: number; style: React.CSSProperties; grosor?: number; vb: string }> = ({
  d, desde, dura = 12, style, grosor = 10, vb,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + dura], [0, 1], clamp);
  return (
    <svg viewBox={vb} style={{ position: "absolute", overflow: "visible", ...style }}>
      <path d={d} pathLength={1} fill="none" stroke={ROJO} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.92} />
    </svg>
  );
};

const Sello: React.FC<{ texto: string; desde: number; x: number; y: number; size: number; rot?: number }> = ({ texto, desde, x, y, size, rot = -10 }) => {
  const p = useSlam(desde);
  if (p <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${interpolate(p, [0, 1], [2.4, 1])})`,
        opacity: interpolate(p, [0, 0.4], [0, 0.95], clamp), border: `${size * 0.07}px solid ${ROJO}`, color: ROJO, fontFamily: anton,
        fontSize: size, padding: `0 ${size * 0.22}px`, lineHeight: 1.15, whiteSpace: "nowrap", filter: R, mixBlendMode: "multiply",
      }}
    >
      {texto}
    </div>
  );
};

/** Texto que se teclea letra por letra. */
const Tecleo: React.FC<{ texto: string; desde: number; hasta: number; style: React.CSSProperties }> = ({ texto, desde, hasta, style }) => {
  const frame = useCurrentFrame();
  const n = Math.round(interpolate(frame, [desde, hasta], [0, texto.length], clamp));
  return <div style={{ fontFamily: maquina, color: NEGRO, ...style }}>{texto.slice(0, n)}<span style={{ opacity: frame % 16 < 8 ? 1 : 0 }}>▌</span></div>;
};

const Silueta: React.FC<{ genero: "ella" | "el"; style: React.CSSProperties }> = ({ genero, style }) => (
  <Persona genero={genero} tinta="url(#trama)" style={style} />
);

const Carrera: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const tElla = useMomento(words, "ella", 0);
  const tCarrera = useMomento(words, "carrera", 22);
  const tPara = useMomento(words, "para", 34);
  const tCasa = useMomento(words, "casa", 54);
  return (
    <>
      <Hoja x={590} y={930} w={420} h={410} rot={4} desde={tElla + 4} color="#d9653b" de="der" cinta={false}>
        <Silueta genero="ella" style={{ position: "absolute", left: 90, top: 30, width: 240 }} />
      </Hoja>
      <Hoja x={70} y={330} w={900} h={600} rot={-2.5} desde={tElla} de="izq">
        <div style={{ padding: "60px 64px", fontFamily: anton, color: NEGRO, lineHeight: 0.98 }}>
          <div style={{ fontSize: 150 }}>DEJÓ SU</div>
          <div style={{ fontSize: 230, position: "relative", display: "inline-block" }}>
            CARRERA
            <Trazo vb="0 0 100 40" desde={tCarrera} d="M8 22 C 4 4, 92 0, 96 18 C 99 34, 20 40, 6 26 C 2 18, 30 6, 60 6"
              style={{ left: -40, top: -10, width: "112%", height: "105%" }} grosor={2.2} />
          </div>
          <Tecleo texto="para cuidar la casa." desde={tPara} hasta={tCasa + 12} style={{ fontSize: 64, marginTop: 22 }} />
        </div>
      </Hoja>
    </>
  );
};

const LETRAS = [
  { c: "2", bg: ROJO, fg: CREMA, f: anton }, { c: "0", bg: NEGRO, fg: CREMA, f: anton },
];

const Divorcio: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tVeinte = useMomento(words, "veinte", 0);
  const tAnos = useMomento(words, "anos", 12);
  const tDesp = useMomento(words, "despues", 24);
  const tDiv = useMomento(words, "divorcian", 50, 1, 2);
  const corte = spring({ frame: frame - tDiv, fps, config: { damping: 15 } });
  const s = sacudida(frame, tDiv, 12);
  return (
    <div style={{ position: "absolute", inset: 0, translate: `${s.x}px ${s.y}px` }}>
      <div style={{ position: "absolute", left: 120, top: 270, display: "flex", gap: 18 }}>
        {LETRAS.map((l, i) => {
          const p = spring({ frame: frame - tVeinte - i * 4, fps, config: { damping: 12, stiffness: 200 } });
          return (
            <div key={i} style={{ filter: SOMBRA, transform: `scale(${p}) rotate(${(azar(i) - 0.5) * 14}deg)` }}>
              <div style={{ background: l.bg, filter: R, color: l.fg, fontFamily: l.f, fontSize: 300, lineHeight: 1, padding: "10px 34px" }}>{l.c}</div>
            </div>
          );
        })}
      </div>
      <Hoja x={540} y={300} w={440} h={150} rot={5} desde={tAnos} de="der" cinta={false}>
        <div style={{ fontFamily: anton, fontSize: 120, color: NEGRO, textAlign: "center", lineHeight: 1.25 }}>AÑOS</div>
      </Hoja>
      <Hoja x={520} y={470} w={460} h={110} rot={-3} desde={tDesp} color="#f2c15c" de="der" cinta={false}>
        <div style={{ fontFamily: maquina, fontSize: 68, color: NEGRO, textAlign: "center", lineHeight: 1.6 }}>después…</div>
      </Hoja>
      {/* polaroid que se parte */}
      {[0, 1].map((lado) => (
        <div
          key={lado}
          style={{
            position: "absolute", inset: 0, clipPath: lado === 0 ? "polygon(0 0, 52% 0, 47% 60%, 51% 100%, 0 100%)" : "polygon(52% 0, 100% 0, 100% 100%, 51% 100%, 47% 60%)",
            translate: `${(lado === 0 ? -1 : 1) * corte * 120}px ${corte * 40}px`, rotate: `${(lado === 0 ? -1 : 1) * corte * 7}deg`,
          }}
        >
          <Hoja x={210} y={700} w={660} h={700} rot={3} desde={-30} color="#f6f1e6" cinta={lado === 0}>
            <div style={{ position: "absolute", left: 40, top: 40, right: 40, height: 520, background: "#c9b99a", overflow: "hidden" }}>
              <Silueta genero="ella" style={{ position: "absolute", left: 60, top: 90, width: 250 }} />
              <Silueta genero="el" style={{ position: "absolute", left: 300, top: 70, width: 250 }} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 40, textAlign: "center", fontFamily: marcador, fontSize: 52, color: NEGRO }}>nosotros ♥</div>
          </Hoja>
        </div>
      ))}
    </div>
  );
};

const Todo: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const tEl = useMomento(words, "el", 0);
  const tTodo = useMomento(words, "todo", 26);
  const tLo = useMomento(words, "lo", 34);
  const tGano = useMomento(words, "gano", 42);
  const tElla = useMomento(words, "ella", 76);
  const tNada = useMomento(words, "nada", 100, 1, 2);
  return (
    <>
      <Hoja x={50} y={360} w={480} h={760} rot={-3} desde={tEl} de="izq">
        <Silueta genero="el" style={{ position: "absolute", left: 150, top: 40, width: 180 }} />
        <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", fontFamily: anton, color: NEGRO }}>
          <div style={{ fontSize: 90 }}>ÉL</div>
          <div style={{ fontSize: 170, color: ROJO, lineHeight: 1, position: "relative", display: "inline-block", opacity: frame >= tTodo ? 1 : 0 }}>
            TODO
            <Trazo vb="0 0 100 10" desde={tTodo + 4} d="M2 6 C 30 2, 70 9, 98 4" style={{ left: 0, top: "92%", width: "100%", height: 24 }} grosor={3} />
          </div>
          <Tecleo texto="lo que ganó" desde={tLo} hasta={tGano + 8} style={{ fontSize: 50, marginTop: 6 }} />
        </div>
      </Hoja>
      <Hoja x={560} y={440} w={470} h={760} rot={3} desde={tElla} de="der">
        <Silueta genero="ella" style={{ position: "absolute", left: 145, top: 40, width: 180 }} />
        <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", fontFamily: anton, color: NEGRO }}>
          <div style={{ fontSize: 90 }}>ELLA</div>
          <div style={{ fontFamily: maquina, fontSize: 60, marginTop: 30, color: "#8a8170" }}>__________</div>
        </div>
        <Sello texto="NADA" desde={tNada} x={235} y={600} size={150} rot={-14} />
      </Hoja>
    </>
  );
};

const CorteBeat: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const tJusto = useMomento(words, "justo", 4);
  const tEsto = useMomento(words, "esto", 46);
  const tSuprema = useMomento(words, "suprema", 72, 1, 0);
  const revela = interpolate(frame, [tJusto - 4, tJusto + 14], [0, 100], clamp);
  return (
    <>
      <Hoja x={40} y={720} w={1000} h={620} rot={-1.5} desde={tEsto} cinta>
        <div style={{ position: "absolute", inset: 30, background: "#cdbd9c", overflow: "hidden" }}>
          <Corte tinta="url(#trama)" style={{ position: "absolute", left: 60, top: 40, width: 820, scale: `${interpolate(frame, [tEsto, tEsto + 120], [1, 1.08])}` }} />
        </div>
      </Hoja>
      <div
        style={{
          position: "absolute", left: 60, right: 60, top: 300, textAlign: "center", fontFamily: marcador, fontSize: 190, color: ROJO,
          rotate: "-4deg", clipPath: `inset(0 ${100 - revela}% 0 0)`, lineHeight: 1.1, textShadow: "0 6px 18px rgba(0,0,0,.4)",
        }}
      >
        ¿Es justo?
      </div>
      <Sello texto="SUPREMA CORTE" desde={tSuprema} x={540} y={1040} size={120} rot={-8} />
    </>
  );
};

const Fondo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: NEGRO }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(236,227,207,.07) 2px, transparent 2.5px)", backgroundSize: "18px 18px" }} />
      <div style={{ position: "absolute", left: -120, top: 1450, width: 700, height: 400, background: "#2a2724", filter: R, rotate: "8deg" }} />
      <div style={{ position: "absolute", right: -100, top: 120, width: 560, height: 260, background: "#2a2724", filter: R, rotate: `${-6 + Math.sin(frame / 50)}deg` }} />
    </AbsoluteFill>
  );
};

const Grano: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", opacity: 0.16, mixBlendMode: "overlay" }}>
        <filter id="grano"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={frame % 9} /></filter>
        <rect width="100%" height="100%" filter="url(#grano)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Corte seco con destello y desfase, como cambio de plano. */
const Camara: React.FC<{ dur: number; i: number; children: React.ReactNode }> = ({ dur, i, children }) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, dur], [1, 1.05]);
  const glitch = i > 0 && frame < 3 ? (3 - frame) * 14 : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${glitch}px) scale(${zoom})` }}>
      {children}
      {i > 0 && <AbsoluteFill style={{ background: CREMA, opacity: interpolate(frame, [0, 4], [0.5, 0], clamp) }} />}
    </AbsoluteFill>
  );
};

const Subtitulo: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const p = usePagina(words, 4, 24);
  if (!p) return null;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1440, display: "flex", justifyContent: "center", opacity: p.entrada }}>
      <div
        style={{
          background: "#0d0d0d", padding: "12px 28px", rotate: `${p.k % 2 ? 1 : -1}deg`, display: "flex", flexWrap: "wrap", justifyContent: "center",
          gap: "0 20px", fontFamily: maquina, fontSize: 64, color: "#f4efe4", lineHeight: 1.25, boxShadow: "0 10px 20px rgba(0,0,0,.5)",
          letterSpacing: 1,
        }}
      >
        {p.pag.map((w, i) => (
          <span key={i} style={{ color: p.activa(i) ? "#ff5a4f" : "#f4efe4", textDecoration: p.activa(i) ? `underline ${ROJO} 5px` : "none", textUnderlineOffset: 10 }}>
            {w.text}
          </span>
        ))}
      </div>
    </div>
  );
};

export const EstiloCollage: React.FC<EstiloProps> = ({ reel }) => {
  const { fps } = useVideoConfig();
  if (!reel) return null;
  const render = ({ e, dur, i }: Beat) => (
    <Camara dur={dur} i={i}>
      {e.id === "carrera" ? <Carrera words={e.words} /> : e.id === "divorcio" ? <Divorcio words={e.words} /> : e.id === "todo" ? <Todo words={e.words} /> : <CorteBeat words={e.words} />}
    </Camara>
  );
  return (
    <AbsoluteFill>
      <FiltrosPapel />
      <Fondo />
      <Beats reel={reel} render={render} />
      <Subtitulo words={palabrasAbsolutas(reel, fps)} />
      <Grano />
    </AbsoluteFill>
  );
};
