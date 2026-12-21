// Estilo A: papel recortado. Figuras de papel con bordes rasgados y sombra, fondo de cartulina.
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "../anim";
import { anton, pincel } from "../fonts";
import { useMomento } from "../sync";
import type { Palabra } from "../types";
import { Beats, type Beat, type EstiloProps, palabrasAbsolutas, sacudida, usePagina } from "./comun";
import { Billete, Casa, Corte, FiltrosPapel, Mazo, Persona } from "./ilustraciones";

export const R = "url(#rasgado)";
export const SOMBRA = "drop-shadow(0 8px 0 rgba(90,60,30,.16)) drop-shadow(0 16px 18px rgba(90,60,30,.28))";
export const TINTA = "#2a2420";

export const usePop = (desde: number, damping = 11) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - desde, fps, config: { damping, mass: 0.8 } });
};

/** Pieza posicionada que entra "saltando" desde abajo, con sombra de papel. */
export const Pieza: React.FC<{
  x: number; y: number; w: number; desde?: number; rot?: number; children: React.ReactNode; style?: React.CSSProperties;
}> = ({ x, y, w, desde = 0, rot = 0, children, style }) => {
  const p = usePop(desde);
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, width: w, filter: SOMBRA, opacity: p > 0.01 ? 1 : 0,
        transform: `translateY(${(1 - p) * 260}px) rotate(${rot + (1 - p) * 12}deg) scale(${0.7 + 0.3 * p})`,
        transformOrigin: "50% 100%", ...style,
      }}
    >
      {children}
    </div>
  );
};

/** "dia" (default) o "noche": mismo papel, paleta sobria para temas duros. */
export type Tono = "dia" | "noche";

export const Suelo: React.FC<{ tono?: Tono }> = ({ tono }) => (
  <div style={{ position: "absolute", left: -40, right: -40, top: 1230, height: tono === "noche" ? 760 : 200, filter: SOMBRA }}>
    <div style={{ width: "100%", height: "100%", background: tono === "noche" ? "#3f5560" : "#88ad6f", filter: R, borderRadius: tono === "noche" ? "50% 50% 0 0 / 8% 8% 0 0" : "50% 50% 0 0 / 30% 30% 0 0" }} />
  </div>
);

export const Fondo: React.FC<{ tono?: Tono }> = ({ tono }) => {
  const frame = useCurrentFrame();
  const noche = tono === "noche";
  return (
    <AbsoluteFill style={{ background: noche ? "#6f8395" : "#f0e4cf" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", opacity: 0.22, mixBlendMode: "multiply" }}>
        <rect width="100%" height="100%" filter="url(#fibra)" />
      </svg>
      <div
        style={{
          position: "absolute", width: 260, height: 260, right: 70, top: 250 + Math.sin(frame / 30) * 8,
          borderRadius: "50%", background: noche ? "#efe6d2" : "#f2c15c", filter: `${R} ${SOMBRA}`,
        }}
      />
      <div style={{ position: "absolute", left: 60, top: 420, width: 300, height: 90, background: noche ? "#a9b6c1" : "#fffaf0", borderRadius: 60, filter: `${R} ${SOMBRA}`, transform: `translateX(${Math.sin(frame / 45) * 20}px)` }} />
    </AbsoluteFill>
  );
};

const Carrera: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const tElla = useMomento(words, "ella", 2);
  const tCarrera = useMomento(words, "carrera", 22);
  const tCuidar = useMomento(words, "cuidar", 40);
  const vuelo = interpolate(frame, [tCuidar, tCuidar + 22], [0, 1], clamp);
  return (
    <>
      <Suelo />
      <Pieza x={420} y={760} w={520} desde={0}><Casa filtro={R} style={{ width: "100%" }} /></Pieza>
      <Pieza x={150} y={828} w={230} desde={tElla}><Persona genero="ella" filtro={R} style={{ width: "100%" }} /></Pieza>
      <Pieza
        x={110} y={560} w={250} desde={tCarrera} rot={-8}
        style={{ translate: `${-vuelo * 700}px ${-vuelo * 520}px`, rotate: `${-vuelo * 70}deg` }}
      >
        <div style={{ background: "#fffaf0", filter: R, padding: "22px 26px", borderRadius: 8, fontFamily: pincel, fontSize: 52, color: TINTA, textAlign: "center", position: "relative" }}>
          Título
          <div style={{ height: 6, background: "#cdbfa6", margin: "10px 0 8px" }} />
          <div style={{ height: 6, background: "#cdbfa6", width: "70%", margin: "0 auto" }} />
          <div style={{ position: "absolute", right: -18, bottom: -18, width: 56, height: 56, borderRadius: "50%", background: "#d9653b" }} />
        </div>
      </Pieza>
    </>
  );
};

const Divorcio: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tVeinte = useMomento(words, "veinte", 2);
  const tDesp = useMomento(words, "despues", 24);
  const tDiv = useMomento(words, "divorcian", 50, 1, 2);
  const n = Math.round(interpolate(frame, [tVeinte, tDesp], [1, 20], clamp));
  const split = spring({ frame: frame - tDiv, fps, config: { damping: 14 } });
  const s = sacudida(frame, tDiv, 10);
  return (
    <div style={{ position: "absolute", inset: 0, translate: `${s.x}px ${s.y}px` }}>
      <Suelo />
      <Pieza x={340} y={270} w={400} desde={tVeinte} rot={-3}>
        <div style={{ background: "#fffaf0", filter: R, borderRadius: 10, overflow: "hidden", textAlign: "center" }}>
          <div style={{ height: 70, background: "#d9653b" }} />
          <div style={{ fontFamily: anton, fontSize: 210, color: TINTA, lineHeight: 1.1 }}>{n}</div>
          <div style={{ fontFamily: pincel, fontSize: 64, color: "#d9653b", marginTop: -14, paddingBottom: 16 }}>años</div>
        </div>
      </Pieza>
      {[0, 1].map((lado) => (
        <div
          key={lado}
          style={{
            position: "absolute", inset: 0,
            clipPath: lado === 0 ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)",
            translate: `${(lado === 0 ? -1 : 1) * split * 150}px ${split * 20}px`,
            rotate: `${(lado === 0 ? -1 : 1) * split * 5}deg`,
          }}
        >
          <Pieza x={280} y={780} w={520} desde={-40}><Casa filtro={R} style={{ width: "100%" }} /></Pieza>
        </div>
      ))}
      <Pieza x={60} y={846} w={210} desde={-40} style={{ translate: `${-split * 40}px 0` }}>
        <Persona genero="ella" filtro={R} style={{ width: "100%" }} />
      </Pieza>
      <Pieza x={810} y={846} w={210} desde={6} style={{ translate: `${split * 40}px 0` }}>
        <Persona genero="el" filtro={R} style={{ width: "100%" }} />
      </Pieza>
    </div>
  );
};

const Todo: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const tEl = useMomento(words, "el", 2);
  const tTodo = useMomento(words, "todo", 26);
  const tGano = useMomento(words, "gano", 40);
  const tElla = useMomento(words, "ella", 76);
  const tNada = useMomento(words, "nada", 100);
  const columpio = Math.sin((frame - tNada) / 4) * 18 * Math.exp(-(frame - tNada) / 25);
  return (
    <>
      <Suelo />
      <Pieza x={110} y={380} w={280} desde={tEl} rot={-4}>
        <div style={{ background: "#fffaf0", filter: R, fontFamily: pincel, fontSize: 96, color: "#243a5e", textAlign: "center", padding: "6px 0" }}>Él</div>
      </Pieza>
      <Pieza x={60} y={870} w={220} desde={tEl}><Persona genero="el" filtro={R} style={{ width: "100%" }} /></Pieza>
      {Array.from({ length: 9 }).map((_, k) => (
        <Pieza key={k} x={290 + (k % 2) * 14} y={1150 - k * 44} w={200} desde={tTodo + (k * (tGano + 10 - tTodo)) / 9} rot={(k % 3) - 1}>
          <Billete filtro={R} style={{ width: "100%" }} />
        </Pieza>
      ))}
      <div style={{ position: "absolute", left: 535, top: 330, width: 10, height: 920, background: "#cdbfa6", filter: R, opacity: frame > tElla - 8 ? 1 : 0 }} />
      <Pieza x={690} y={380} w={300} desde={tElla} rot={4}>
        <div style={{ background: "#fffaf0", filter: R, fontFamily: pincel, fontSize: 96, color: "#2f7f7a", textAlign: "center", padding: "6px 0" }}>Ella</div>
      </Pieza>
      <Pieza x={800} y={870} w={220} desde={tElla}><Persona genero="ella" filtro={R} style={{ width: "100%" }} /></Pieza>
      <Pieza x={590} y={1010} w={190} desde={tNada} style={{ rotate: `${columpio}deg`, transformOrigin: "50% 0" }}>
        <div style={{ background: "#fffaf0", filter: R, fontFamily: anton, fontSize: 110, color: "#d9653b", textAlign: "center", borderRadius: 10 }}>$0</div>
      </Pieza>
    </>
  );
};

const CorteBeat: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tJusto = useMomento(words, "justo", 6);
  const tEsto = useMomento(words, "esto", 46);
  const tCorte = useMomento(words, "corte", 84, 1, 10);
  const arriba = spring({ frame: frame - tEsto, fps, config: { damping: 16 } });
  const golpe = spring({ frame: frame - tCorte, fps, config: { damping: 9, stiffness: 160 } });
  const impacto = tCorte + 7;
  const s = sacudida(frame, impacto, 16);
  const wobble = Math.sin((frame - tJusto) / 3) * 10 * Math.exp(-(frame - tJusto) / 18);
  return (
    <div style={{ position: "absolute", inset: 0, translate: `${s.x}px ${s.y}px` }}>
      <Suelo />
      <Pieza
        x={290} y={330} w={500} desde={tJusto}
        style={{ rotate: `${wobble}deg`, translate: `${-arriba * 200}px ${-arriba * 90}px`, scale: `${1 - arriba * 0.5}` }}
      >
        <div style={{ width: 500, height: 500, borderRadius: "50%", background: "#e8b04a", filter: R, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: pincel, fontSize: 400, color: "#243a5e", lineHeight: 1 }}>?</div>
      </Pieza>
      <Pieza x={180} y={700} w={720} desde={tEsto}>
        <div style={{ position: "relative" }}>
          <div style={{ position: "absolute", left: 60, right: 60, top: -60, height: 600, borderRadius: "50% 50% 0 0", background: "#d9653b", filter: R }} />
          <Corte filtro={R} style={{ width: "100%", position: "relative" }} />
        </div>
      </Pieza>
      {/* mazo: pivote en el mango (derecha), la cabeza cae sobre el techo */}
      <div style={{ position: "absolute", left: 1050, top: 770, rotate: `${interpolate(golpe, [0, 1], [62, 0])}deg`, opacity: frame > tCorte - 6 ? 1 : 0 }}>
        <div style={{ position: "absolute", left: -210, top: -378, width: 420, transformOrigin: "210px 378px", rotate: "-90deg", filter: SOMBRA }}>
          <Mazo filtro={R} style={{ width: "100%" }} />
        </div>
      </div>
      {frame >= impacto &&
        Array.from({ length: 7 }).map((_, k) => {
          const a = (-150 + k * 30) * (Math.PI / 180);
          const d = interpolate(frame, [impacto, impacto + 14], [40, 170], clamp);
          return (
            <div
              key={k}
              style={{
                position: "absolute", left: 690 + Math.cos(a) * d, top: 760 + Math.sin(a) * d, width: 46, height: 12,
                background: k % 2 ? "#e8b04a" : "#d9653b", rotate: `${(a * 180) / Math.PI}deg`, borderRadius: 6,
                opacity: interpolate(frame, [impacto + 8, impacto + 16], [1, 0], clamp), filter: R,
              }}
            />
          );
        })}
    </div>
  );
};

export const Subtitulo: React.FC<{ words: Palabra[] }> = ({ words }) => {
  const p = usePagina(words, 4, 24);
  if (!p) return null;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1400, display: "flex", justifyContent: "center", filter: SOMBRA }}>
      <div
        style={{
          background: "#fffaf0", filter: R, padding: "14px 34px 18px", rotate: `${p.k % 2 ? 1.5 : -1.5}deg`,
          scale: `${0.9 + 0.1 * p.entrada}`, opacity: p.entrada, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 22px",
          fontFamily: pincel, fontSize: 78, color: TINTA, lineHeight: 1.15,
        }}
      >
        {p.pag.map((w, i) => (
          <span key={i} style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: -6, right: -6, bottom: 8, height: 22, background: "#f2c15c", opacity: p.activa(i) ? 0.9 : 0, borderRadius: 4 }} />
            <span style={{ position: "relative" }}>{w.text}</span>
          </span>
        ))}
      </div>
    </div>
  );
};

export const EstiloPapel: React.FC<EstiloProps> = ({ reel }) => {
  const { fps } = useVideoConfig();
  if (!reel) return null;
  const render = ({ e }: Beat) => {
    switch (e.id) {
      case "carrera": return <Carrera words={e.words} />;
      case "divorcio": return <Divorcio words={e.words} />;
      case "todo": return <Todo words={e.words} />;
      default: return <CorteBeat words={e.words} />;
    }
  };
  return (
    <AbsoluteFill>
      <FiltrosPapel />
      <Fondo />
      <Beats reel={reel} render={render} />
      <Subtitulo words={palabrasAbsolutas(reel, fps)} />
    </AbsoluteFill>
  );
};
