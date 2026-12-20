// Biblioteca de elementos de papel para la plantilla "historia".
// Cada elemento se describe en el guion JSON; aquí se resuelve su posición, entrada, salida y animación.
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "../anim";
import { anton, pincel, sans } from "../fonts";
import { R, SOMBRA, TINTA } from "../estilos/Papel";
import { Billete, Casa, Corte, Mazo, Persona } from "../estilos/ilustraciones";
import { useMomento } from "../sync";
import type { Palabra } from "../types";

export type Lugar = "izq" | "centro" | "der" | "arriba" | "arriba-izq" | "arriba-der";
export type Elemento = {
  e: "persona" | "casa" | "billetes" | "cero" | "corte" | "balanza" | "calendario" | "documento" | "cartel" | "signo" | "corazon" | "diploma";
  lugar?: Lugar;
  x?: number; // centro horizontal en px (anula el lugar)
  entra?: string; // palabra de la voz en que aparece ("ella" o "ella#2" = segunda vez)
  sale?: string; // palabra en que sale volando
  parte?: string; // palabra en que se parte en dos
  ya?: boolean; // ya estaba en la escena anterior: sin animación de entrada
  genero?: "ella" | "el" | "nina" | "nino";
  ropa?: string;
  etiqueta?: string;
  texto?: string;
  numero?: number;
  n?: number;
  hasta?: string;
  golpe?: string;
  inclina?: "izq" | "der";
  en?: string;
  lineas?: string[];
  color?: string;
};

export const SUELO_Y = 1250;
const XS: Record<Lugar, number> = { izq: 210, centro: 540, der: 870, arriba: 540, "arriba-izq": 290, "arriba-der": 790 };
const esArriba = (l: Lugar) => l.startsWith("arriba");
export const COLORES = { terracota: "#d9653b", mostaza: "#e8b04a", verde: "#2f7f7a", marino: "#243a5e", rosa: "#e98a8a", crema: "#fffaf0" };

/** Frame de una palabra; admite "palabra#n". */
export const useMomentoClave = (words: Palabra[], clave: string | undefined, respaldo: number) => {
  const [p, n] = (clave ?? "").split("#");
  const f = useMomento(words, p || "\u0000", respaldo, n ? Number(n) : 1);
  return clave ? f : respaldo;
};

/** Ancho en px según el tipo de elemento y si va al centro o a un lado. */
const ancho = (el: Elemento, lugar: Lugar) => {
  const centro = lugar === "centro" || lugar === "arriba";
  switch (el.e) {
    case "persona": return el.genero === "nina" || el.genero === "nino" ? 150 : 220;
    case "casa": return centro ? 480 : 300;
    case "corte": return centro ? 660 : 340;
    case "balanza": return centro ? 440 : 300;
    case "billetes": return 190;
    case "cero": return 190;
    case "calendario": return 330;
    case "documento": return centro ? 560 : 400;
    case "signo": return centro ? 300 : 220;
    case "corazon": return centro ? 260 : 190;
    case "diploma": return 250;
    case "cartel": return 0; // ancho automático
  }
};
const proporcion: Partial<Record<Elemento["e"], number>> = { persona: 1.8, casa: 0.95, corte: 0.767, balanza: 0.9, cero: 1.7, billetes: 0.45 };

/** Dónde cae la cabeza del mazo de una "corte" con golpe (para las chispas). */
export const puntoGolpe = (el: Elemento) => {
  const lugar = el.lugar ?? "centro";
  const w = ancho(el, lugar);
  const cx = el.x ?? XS[lugar];
  return { x: cx - w / 2 + w * 0.98 - w * 0.47, y: SUELO_Y - w * 0.767 + w * 0.12 };
};

/** Coloca, hace entrar, salir o partirse a un elemento. */
export const Pieza: React.FC<{ el: Elemento; words: Palabra[]; i: number }> = ({ el, words, i }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lugar = el.lugar ?? "centro";
  const tIn = useMomentoClave(words, el.entra, i * 4);
  const tOut = useMomentoClave(words, el.sale, 99999);
  const tParte = useMomentoClave(words, el.parte, 99999);
  const p = el.ya ? 1 : spring({ frame: frame - tIn, fps, config: { damping: 11, mass: 0.8 } });
  const vuelo = interpolate(frame, [tOut, tOut + 20], [0, 1], clamp);
  const corte = spring({ frame: frame - tParte, fps, config: { damping: 14 } });
  const w = ancho(el, lugar);
  const cx = el.x ?? XS[lugar];
  const arriba = esArriba(lugar);
  const h = el.e === "billetes" ? 0 : w * (proporcion[el.e] ?? 0);
  const pos: React.CSSProperties = arriba
    ? { left: w ? cx - w / 2 : 0, right: w ? undefined : 0, top: lugar === "arriba" ? 290 : 330, display: w ? undefined : "flex", justifyContent: "center" }
    : { left: cx - w / 2, top: SUELO_Y - h };
  if (p < 0.01 && !el.ya) return null;
  const contenido = <Contenido el={el} w={w} words={words} />;
  return (
    <div
      style={{
        position: "absolute", width: w || undefined, ...pos, filter: SOMBRA, transformOrigin: "50% 100%",
        transform: `translateY(${(1 - p) * 260}px) rotate(${(1 - p) * 12 - vuelo * 70}deg) scale(${0.7 + 0.3 * p})`,
        translate: `${-vuelo * 700}px ${-vuelo * 600}px`, opacity: 1 - vuelo * 0.6,
      }}
    >
      {el.parte ? (
        <div style={{ position: "relative" }}>
          {[0, 1].map((lado) => (
            <div
              key={lado}
              style={{
                position: lado ? "absolute" : "relative", inset: lado ? 0 : undefined,
                clipPath: lado ? "polygon(52% 0,100% 0,100% 100%,47% 100%,53% 55%,46% 30%)" : "polygon(0 0,52% 0,46% 30%,53% 55%,47% 100%,0 100%)",
                translate: `${(lado ? 1 : -1) * corte * 50}px ${corte * 16}px`, rotate: `${(lado ? 1 : -1) * corte * 8}deg`,
              }}
            >
              {contenido}
            </div>
          ))}
        </div>
      ) : contenido}
    </div>
  );
};

const Hoja: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; color?: string }> = ({ children, style, color = COLORES.crema }) => (
  <div style={{ position: "relative", ...style }}>
    <div style={{ position: "absolute", inset: 0, background: color, filter: R, borderRadius: 8 }} />
    <div style={{ position: "relative" }}>{children}</div>
  </div>
);

const Contenido: React.FC<{ el: Elemento; w: number; words: Palabra[] }> = ({ el, w, words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tIn = useMomentoClave(words, el.entra, 0);
  const tHasta = useMomentoClave(words, el.hasta, tIn + 30);
  const tEn = useMomentoClave(words, el.en, tIn + 10);
  const tGolpe = useMomentoClave(words, el.golpe, 99999);
  const full: React.CSSProperties = { width: "100%", display: "block" };
  switch (el.e) {
    case "persona": {
      const nino = el.genero === "nina" || el.genero === "nino";
      return (
        <div style={{ position: "relative" }}>
          <Persona genero={el.genero === "el" || el.genero === "nino" ? "el" : "ella"} ropa={el.ropa ?? (nino ? COLORES.mostaza : undefined)} filtro={R} style={full} />
          {el.etiqueta && <Etiqueta texto={el.etiqueta} y={-110} />}
        </div>
      );
    }
    case "casa": return <Casa filtro={R} style={full} />;
    case "corte": {
      const golpe = spring({ frame: frame - tGolpe, fps, config: { damping: 9, stiffness: 160 } });
      return (
        <div style={{ position: "relative" }}>
          <div style={{ position: "absolute", left: "9%", right: "9%", top: "-12%", height: "100%", borderRadius: "50% 50% 0 0", background: COLORES.terracota, filter: R }} />
          <Corte filtro={R} style={{ ...full, position: "relative" }} />
          {el.golpe && frame > tGolpe - 6 && (
            <div style={{ position: "absolute", left: w * 0.98, top: w * 0.12, rotate: `${interpolate(golpe, [0, 1], [62, 0])}deg` }}>
              <div style={{ position: "absolute", left: -w * 0.32, top: -w * 0.57, width: w * 0.64, transformOrigin: `${w * 0.32}px ${w * 0.57}px`, rotate: "-90deg" }}>
                <Mazo filtro={R} style={full} />
              </div>
            </div>
          )}
        </div>
      );
    }
    case "billetes": {
      const n = el.n ?? 8;
      return (
        <div style={{ position: "relative", height: 1 }}>
          {Array.from({ length: n }).map((_, k) => {
            const t = tIn + (k * Math.max(tHasta - tIn, n * 2)) / n;
            const q = spring({ frame: frame - t, fps, config: { damping: 12 } });
            if (q < 0.01) return null;
            return (
              <div key={k} style={{ position: "absolute", left: (k % 2) * 12, top: -(k + 1) * 44 - (1 - q) * 300, width: w, rotate: `${(k % 3) - 1}deg`, opacity: q }}>
                <Billete filtro={R} style={full} />
              </div>
            );
          })}
        </div>
      );
    }
    case "cero": {
      const c = Math.sin((frame - tIn) / 4) * 18 * Math.exp(-(frame - tIn) / 25);
      return (
        <Hoja style={{ rotate: `${c}deg`, transformOrigin: "50% 0" }}>
          <div style={{ fontFamily: anton, fontSize: w * 0.55, color: COLORES.terracota, textAlign: "center", lineHeight: 1.1 }}>{el.texto ?? "$0"}</div>
        </Hoja>
      );
    }
    case "balanza": {
      const k = spring({ frame: frame - tEn, fps, config: { damping: 10 } });
      const ang = el.inclina ? (el.inclina === "izq" ? -1 : 1) * 14 * k : Math.sin(frame / 12) * 3;
      const rad = (ang * Math.PI) / 180;
      const plato = (lado: -1 | 1) => {
        const x = 200 + lado * 150 * Math.cos(rad);
        const y = 110 + lado * 150 * Math.sin(rad);
        return (
          <g key={lado}>
            <line x1={x} y1={y} x2={x - 50} y2={y + 110} stroke={TINTA} strokeWidth="4" />
            <line x1={x} y1={y} x2={x + 50} y2={y + 110} stroke={TINTA} strokeWidth="4" />
            <path d={`M${x - 70} ${y + 110} L${x + 70} ${y + 110} Q${x} ${y + 170} ${x - 70} ${y + 110} Z`} fill={COLORES.mostaza} />
          </g>
        );
      };
      return (
        <svg viewBox="0 0 400 360" style={full}>
          <g filter={R}>
            <rect x="188" y="100" width="24" height="220" fill="#8c5a2b" />
            <path d="M110 350 L290 350 L250 310 L150 310 Z" fill="#6b3f1d" />
            <rect x="40" y="100" width="320" height="18" rx="9" fill="#8c5a2b" transform={`rotate(${ang} 200 109)`} />
            <circle cx="200" cy="100" r="20" fill={COLORES.mostaza} />
            {plato(-1)}
            {plato(1)}
          </g>
        </svg>
      );
    }
    case "calendario": {
      const n = Math.round(interpolate(frame, [tIn, tHasta], [1, el.numero ?? 1], clamp));
      return (
        <Hoja style={{ rotate: "-3deg", overflow: "hidden", textAlign: "center" }}>
          <div style={{ height: 64, background: COLORES.terracota, borderRadius: "8px 8px 0 0" }} />
          <div style={{ fontFamily: anton, fontSize: 190, color: TINTA, lineHeight: 1.1 }}>{n}</div>
          <div style={{ fontFamily: pincel, fontSize: 60, color: COLORES.terracota, marginTop: -12, paddingBottom: 14 }}>{el.texto ?? "años"}</div>
        </Hoja>
      );
    }
    case "documento":
      return (
        <Hoja style={{ padding: "30px 34px 36px", rotate: "2deg" }}>
          {el.texto && <div style={{ fontFamily: pincel, fontSize: 64, color: TINTA, lineHeight: 1.05, marginBottom: 16 }}>{el.texto}</div>}
          {(el.lineas ?? []).map((l, k) => (
            <div key={k} style={{ fontFamily: sans, fontWeight: 600, fontSize: 34, color: "#5b5248", lineHeight: 1.3, marginTop: 6 }}>{l}</div>
          ))}
          {!el.lineas && [100, 86, 92, 60].map((x, k) => <div key={k} style={{ height: 10, width: `${x}%`, background: "#d8ccb6", marginTop: 16, borderRadius: 5 }} />)}
        </Hoja>
      );
    case "cartel":
      return (
        <Hoja style={{ padding: "8px 40px 14px", rotate: "-2deg" }} color={el.color ?? COLORES.crema}>
          <div style={{ fontFamily: pincel, fontSize: 96, color: TINTA, lineHeight: 1.1, textAlign: "center", maxWidth: 880 }}>{el.texto}</div>
        </Hoja>
      );
    case "signo": {
      const wob = Math.sin((frame - tIn) / 3) * 10 * Math.exp(-(frame - tIn) / 18);
      return (
        <div style={{ width: w, height: w, borderRadius: "50%", background: el.color ?? COLORES.mostaza, filter: R, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: pincel, fontSize: w * 0.8, color: COLORES.marino, lineHeight: 1, rotate: `${wob}deg` }}>
          {el.texto ?? "?"}
        </div>
      );
    }
    case "corazon": {
      const lat = 1 + Math.max(0, Math.sin(frame / 5)) * 0.06;
      return (
        <svg viewBox="0 0 200 180" style={{ ...full, scale: `${lat}` }}>
          <path filter={R} d="M100 170 C 20 110, 0 70, 20 35 C 40 0, 90 5, 100 45 C 110 5, 160 0, 180 35 C 200 70, 180 110, 100 170 Z" fill={el.color ?? "#e2574c"} />
        </svg>
      );
    }
    case "diploma":
      return (
        <Hoja style={{ padding: "22px 26px", rotate: "-8deg", textAlign: "center" }}>
          <div style={{ fontFamily: pincel, fontSize: 52, color: TINTA }}>{el.texto ?? "Título"}</div>
          <div style={{ height: 6, background: "#cdbfa6", margin: "10px 0 8px" }} />
          <div style={{ height: 6, background: "#cdbfa6", width: "70%", margin: "0 auto" }} />
          <div style={{ position: "absolute", right: -18, bottom: -18, width: 56, height: 56, borderRadius: "50%", background: COLORES.terracota }} />
        </Hoja>
      );
  }
};

export const Etiqueta: React.FC<{ texto: string; y: number }> = ({ texto, y }) => (
  <div style={{ position: "absolute", left: -60, right: -60, top: y, display: "flex", justifyContent: "center" }}>
    <Hoja style={{ padding: "2px 24px 6px", rotate: "-3deg" }}>
      <div style={{ fontFamily: pincel, fontSize: 64, color: COLORES.marino, whiteSpace: "nowrap" }}>{texto}</div>
    </Hoja>
  </div>
);

