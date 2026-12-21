// Plantilla "historia" (papel recortado, 9:16): historias de sentencias contadas como cuento.
// Todo sale del guion JSON (formato "historia"); no hace falta escribir código por video.
import { Audio } from "@remotion/media";
import { createContext, useContext } from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "../anim";
import { Fondo, R, SOMBRA, Subtitulo, Suelo as SueloBase, TINTA, type Tono } from "../estilos/Papel";
import { Beats, type Beat, type EstiloProps, palabrasAbsolutas, sacudida } from "../estilos/comun";
import { FiltrosPapel } from "../estilos/ilustraciones";
import { anton, mono, pincel, sans, serif } from "../fonts";
import type { Palabra } from "../types";
import { COLORES, type Elemento, Pieza, puntoGolpe, useMomentoClave } from "./elementos";

// Campo "tono" del guion: "noche" para temas duros (violencia, muerte); sin él, el papel claro de siempre.
const TonoCtx = createContext<Tono>("dia");
const Suelo: React.FC = () => <SueloBase tono={useContext(TonoCtx)} />;

type EscenaH = {
  tipo: "escena" | "tesis" | "cierre";
  // escena
  elementos?: Elemento[];
  tono?: Tono; // anula el tono del guion solo en esta escena (p. ej. la parte de la cárcel)
  suelo?: boolean;
  partir?: string;
  sacudir?: string;
  // tesis
  sello?: string;
  organo?: string;
  clave?: string;
  rubro?: string;
  registro?: string;
  entra?: string;
  // cierre
  modo?: "comenta" | "comparte" | "consulto" | "sigue";
  texto?: string;
};

const Escena: React.FC<{ s: EscenaH; words: Palabra[] }> = ({ s, words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tPartir = useMomentoClave(words, s.partir, 99999);
  const tSacudir = useMomentoClave(words, s.sacudir, 99999);
  const golpes = (s.elementos ?? []).filter((e) => e.golpe);
  const tGolpe = useMomentoClave(words, golpes[0]?.golpe, 99999);
  const k = spring({ frame: frame - tPartir, fps, config: { damping: 14 } });
  const sh1 = sacudida(frame, tSacudir, 14);
  const sh2 = sacudida(frame, tGolpe + 7, 16);
  const sh3 = sacudida(frame, tPartir, 10);
  const els = (s.elementos ?? []).map((el, i) => ({ el, nodo: <Pieza key={i} el={el} words={words} i={i} /> }));
  const arriba = els.filter((x) => (x.el.lugar ?? "").startsWith("arriba")).map((x) => x.nodo);
  const piezas = els.filter((x) => !(x.el.lugar ?? "").startsWith("arriba")).map((x) => x.nodo);
  return (
    <div style={{ position: "absolute", inset: 0, translate: `${sh1.x + sh2.x + sh3.x}px ${sh1.y + sh2.y + sh3.y}px` }}>
      {s.suelo !== false && <Suelo />}
      {s.partir
        ? [0, 1].map((lado) => (
            <div
              key={lado}
              style={{
                position: "absolute", inset: 0, clipPath: lado ? "inset(0 0 0 50%)" : "inset(0 50% 0 0)",
                translate: `${(lado ? 1 : -1) * k * 80}px ${k * 18}px`, rotate: `${(lado ? 1 : -1) * k * 4}deg`,
              }}
            >
              {piezas}
            </div>
          ))
        : piezas}
      {arriba}
      {golpes.length > 0 && frame >= tGolpe + 7 && <Chispas desde={tGolpe + 7} {...puntoGolpe(golpes[0])} />}
    </div>
  );
};

const Chispas: React.FC<{ desde: number; x: number; y: number }> = ({ desde, x, y }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 7 }).map((_, k) => {
        const a = (-150 + k * 30) * (Math.PI / 180);
        const d = interpolate(frame, [desde, desde + 14], [40, 170], clamp);
        return (
          <div
            key={k}
            style={{
              position: "absolute", left: x + Math.cos(a) * d, top: y + Math.sin(a) * d, width: 46, height: 12, borderRadius: 6,
              background: k % 2 ? COLORES.mostaza : COLORES.terracota, rotate: `${(a * 180) / Math.PI}deg`, filter: R,
              opacity: interpolate(frame, [desde + 8, desde + 16], [1, 0], clamp),
            }}
          />
        );
      })}
    </>
  );
};

const Tesis: React.FC<{ s: EscenaH; words: Palabra[] }> = ({ s, words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tSello = useMomentoClave(words, s.entra, 24);
  const p = spring({ frame, fps, config: { damping: 13 } });
  const sello = spring({ frame: frame - tSello, fps, config: { damping: 12, stiffness: 220, mass: 0.6 } });
  return (
    <>
      <Suelo />
      <div style={{ position: "absolute", left: 80, right: 80, top: 330, filter: SOMBRA, transform: `translateY(${(1 - p) * 900}px) rotate(${(1 - p) * 10 - 1.5}deg)` }}>
        <div style={{ position: "absolute", inset: 0, background: COLORES.crema, filter: R, borderRadius: 10 }} />
        <div style={{ position: "relative", padding: "0 0 40px" }}>
          <div style={{ background: COLORES.mostaza, padding: "18px 44px", display: "flex", justifyContent: "space-between", alignItems: "baseline", borderRadius: "10px 10px 0 0", filter: R }}>
            <span style={{ fontFamily: anton, fontSize: 54, color: TINTA, letterSpacing: 2 }}>LA TESIS</span>
            <span style={{ fontFamily: pincel, fontSize: 48, color: TINTA }}>{s.organo}</span>
          </div>
          <div style={{ padding: "26px 44px 0" }}>
            {s.clave && <div style={{ fontFamily: mono, fontWeight: 500, fontSize: 36, color: COLORES.terracota }}>{s.clave}</div>}
            <div style={{ fontFamily: serif, fontWeight: 600, fontSize: 50, lineHeight: 1.22, color: TINTA, marginTop: 14 }}>{s.rubro}</div>
            {s.registro && <div style={{ fontFamily: mono, fontSize: 30, color: "#7a6f62", marginTop: 26 }}>Registro digital {s.registro}</div>}
          </div>
        </div>
        {s.sello && sello > 0.001 && (
          <div
            style={{
              position: "absolute", right: 30, bottom: -40, transform: `rotate(-10deg) scale(${interpolate(sello, [0, 1], [2.4, 1])})`,
              opacity: interpolate(sello, [0, 0.4], [0, 0.95], clamp), border: `8px solid #c8372d`, color: "#c8372d", fontFamily: anton,
              fontSize: 72, padding: "0 22px", lineHeight: 1.2, filter: R, mixBlendMode: "multiply", whiteSpace: "nowrap",
            }}
          >
            {s.sello}
          </div>
        )}
      </div>
    </>
  );
};

const Cierre: React.FC<{ s: EscenaH }> = ({ s }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 11, mass: 0.8 } });
  const p2 = spring({ frame: frame - 14, fps, config: { damping: 11, mass: 0.8 } });
  const entra = (q: number, rot = 0): React.CSSProperties => ({
    transform: `translateY(${(1 - q) * 300}px) rotate(${rot + (1 - q) * 10}deg) scale(${0.7 + 0.3 * q})`, opacity: q > 0.01 ? 1 : 0, filter: SOMBRA,
  });
  const modo = s.modo ?? "comenta";
  const sub = modo === "comenta" ? "Te leo en comentarios" : modo === "comparte" ? "Mándaselo a quien le sirva" : modo === "sigue" ? "Sigue para más historias" : "consulto.page";
  const avion = interpolate(frame, [10, 70], [0, 1], clamp);
  return (
    <>
      <Suelo />
      <div style={{ position: "absolute", left: 90, right: 90, top: 380, display: "flex", flexDirection: "column", alignItems: "center", gap: 70 }}>
        <div style={{ position: "relative", ...entra(p, -2) }}>
          <div style={{ position: "absolute", inset: 0, background: COLORES.crema, filter: R, borderRadius: modo === "comenta" ? 70 : 12 }} />
          {modo === "comenta" && <div style={{ position: "absolute", left: 110, bottom: -60, width: 90, height: 90, background: COLORES.crema, clipPath: "polygon(0 0,100% 0,10% 100%)", filter: R }} />}
          <div style={{ position: "relative", padding: "44px 56px", textAlign: "center" }}>
            {modo === "consulto" && (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, marginBottom: 20 }}>
                <Img src={staticFile("brand/consulto-icon.svg")} style={{ width: 84, height: 84 }} />
                <span style={{ fontFamily: serif, fontWeight: 600, fontSize: 64, letterSpacing: 4, color: TINTA }}>CONSULTO</span>
              </div>
            )}
            <div style={{ fontFamily: pincel, fontSize: 92, lineHeight: 1.1, color: TINTA }}>{s.texto}</div>
          </div>
        </div>
        <div style={{ position: "relative", ...entra(p2, 3) }}>
          <div style={{ position: "absolute", inset: 0, background: modo === "consulto" ? "#653aff" : COLORES.mostaza, filter: R, borderRadius: 10 }} />
          <div style={{ position: "relative", padding: "10px 40px 16px", fontFamily: pincel, fontSize: 70, color: modo === "consulto" ? "#fff" : TINTA }}>{sub}</div>
        </div>
      </div>
      {modo === "comparte" && (
        <svg viewBox="0 0 120 80" style={{ position: "absolute", width: 200, left: interpolate(avion, [0, 1], [-220, 1100]), top: interpolate(avion, [0, 1], [1150, 260]) + Math.sin(avion * 9) * 40, rotate: "-25deg", filter: SOMBRA }}>
          <path filter={R} d="M0 40 L120 0 L70 80 L55 50 Z" fill={COLORES.crema} />
          <path d="M55 50 L120 0" stroke="#cdbfa6" strokeWidth="3" />
        </svg>
      )}
    </>
  );
};

/** Nota de los primeros segundos: deja claro que la voz narra a partir de la sentencia. */
const Aviso: React.FC<{ texto: string }> = ({ texto }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1590, textAlign: "center", opacity: interpolate(frame, [0, 8, 150, 170], [0, 1, 1, 0], clamp) }}>
      <span style={{ fontFamily: sans, fontWeight: 600, fontSize: 34, color: TINTA, background: "rgba(255,250,240,.85)", padding: "8px 22px", borderRadius: 8 }}>{texto}</span>
    </div>
  );
};

export const Historia: React.FC<EstiloProps> = ({ reel }) => {
  const { fps } = useVideoConfig();
  if (!reel) return null;
  const tono: Tono = reel.tono ?? "dia";
  const render = ({ e }: Beat) => {
    const s = e as unknown as EscenaH;
    const nodo = s.tipo === "tesis" ? <Tesis s={s} words={e.words} /> : s.tipo === "cierre" ? <Cierre s={s} /> : <Escena s={s} words={e.words} />;
    if (!s.tono || s.tono === tono) return nodo;
    return (
      <TonoCtx.Provider value={s.tono}>
        <Fondo tono={s.tono} />
        {nodo}
      </TonoCtx.Provider>
    );
  };
  return (
    <AbsoluteFill>
      <FiltrosPapel />
      <Fondo tono={tono} />
      <TonoCtx.Provider value={tono}>
        <Beats reel={reel} render={render} />
      </TonoCtx.Provider>
      {reel.aviso && <Aviso texto={reel.aviso} />}
      <Subtitulo words={palabrasAbsolutas(reel, fps)} />
      {reel.musica && <Audio src={staticFile(reel.musica.src)} volume={reel.musica.volumen ?? 0.06} />}
    </AbsoluteFill>
  );
};
