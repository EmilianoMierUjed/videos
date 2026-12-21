// Biblioteca de elementos de papel para la plantilla "historia".
// Cada elemento se describe en el guion JSON; aquí se resuelve su posición, entrada, salida y animación.
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "../anim";
import { anton, pincel, sans, serif } from "../fonts";
import { R, SOMBRA, TINTA } from "../estilos/Papel";
import { Billete, Casa, Corte, Mazo, Persona } from "../estilos/ilustraciones";
import { momentos, useMomento } from "../sync";
import type { Palabra } from "../types";

export type Lugar = "izq" | "centro" | "der" | "arriba" | "arriba-izq" | "arriba-der";
export type Elemento = {
  e: "persona" | "casa" | "billetes" | "cero" | "corte" | "balanza" | "calendario" | "documento" | "cartel" | "signo" | "corazon" | "diploma" | "retrato" | "puerta" | "puesto" | "reja" | "periodico" | "muneca";
  lugar?: Lugar;
  x?: number; // centro horizontal en px (anula el lugar)
  entra?: string; // palabra de la voz en que aparece ("ella" o "ella#2" = segunda vez)
  sale?: string; // palabra en que sale volando
  parte?: string; // palabra en que se parte en dos
  ya?: boolean; // ya estaba en la escena anterior: sin animación de entrada
  genero?: "ella" | "el" | "nina" | "nino";
  ropa?: string;
  pelo?: string;
  etiqueta?: string;
  texto?: string;
  numero?: number;
  n?: number;
  hasta?: string;
  golpe?: string;
  inclina?: "izq" | "der";
  en?: string;
  escala?: number; // agranda o achica el elemento (1 = normal)
  lineas?: string[];
  lineasEn?: string[]; // documento: palabra en que aparece cada línea
  letrero?: string; // puerta: texto del letrero
  abre?: string; // puerta: palabra en que se abre
  sello?: string; // documento: texto del sello rojo
  sella?: string; // documento: palabra en que cae el sello
  color?: string;
  carga?: "bebe"; // persona: lleva un bebé en brazos (aparece en la palabra `en`, si se da)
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
const ancho = (el: Elemento, lugar: Lugar) => anchoBase(el, lugar) * (el.escala ?? 1);
const anchoBase = (el: Elemento, lugar: Lugar) => {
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
    case "retrato": return centro ? 400 : 290;
    case "puerta": return centro ? 400 : 330;
    case "puesto": return centro ? 520 : 380;
    case "reja": return centro ? 620 : 380;
    case "periodico": return centro ? 600 : 420;
    case "muneca": return 130;
    case "cartel": return 0; // ancho automático
  }
};
const proporcion: Partial<Record<Elemento["e"], number>> = { persona: 1.8, casa: 0.95, corte: 0.767, balanza: 0.9, cero: 1.7, billetes: 0.45, retrato: 1.3, puerta: 1.75, puesto: 0.78, reja: 1.05, muneca: 1.5 };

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
  const tAbre = useMomentoClave(words, el.abre, 99999);
  const tLineas = momentos(words, fps, el.lineasEn ?? [], () => 0);
  const tSella = useMomentoClave(words, el.sella, tIn + 24);
  const sello = spring({ frame: frame - tSella, fps, config: { damping: 12, stiffness: 220, mass: 0.6 } });
  const full: React.CSSProperties = { width: "100%", display: "block" };
  switch (el.e) {
    case "persona": {
      const nino = el.genero === "nina" || el.genero === "nino";
      return (
        <div style={{ position: "relative", rotate: `${Math.sin(frame / 22 + w) * 0.9}deg`, transformOrigin: "50% 100%" }}>
          <Persona genero={el.genero === "el" || el.genero === "nino" ? "el" : "ella"} ropa={el.ropa ?? (nino ? COLORES.mostaza : undefined)} pelo={el.pelo} filtro={R} style={full} />
          {el.carga === "bebe" && <Bebe w={w} p={el.en ? spring({ frame: frame - tEn, fps, config: { damping: 11 } }) : 1} />}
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
      const n = Math.round(interpolate(frame, [tIn, tHasta], [(el.numero ?? 1) >= 1000 ? el.numero! - 9 : 1, el.numero ?? 1], clamp));
      return (
        <Hoja style={{ rotate: "-3deg", overflow: "hidden", textAlign: "center" }}>
          <div style={{ height: 64, background: COLORES.terracota, borderRadius: "8px 8px 0 0" }} />
          <div style={{ fontFamily: anton, fontSize: (el.numero ?? 1) >= 1000 ? 150 : 190, color: TINTA, lineHeight: 1.1 }}>{n}</div>
          <div style={{ fontFamily: pincel, fontSize: 60, color: COLORES.terracota, marginTop: -12, paddingBottom: 14 }}>{el.texto ?? "años"}</div>
        </Hoja>
      );
    }
    case "puerta": {
      const a = spring({ frame: frame - tAbre, fps, config: { damping: 16, mass: 1.2 } });
      return (
        <div style={{ position: "relative", height: w * 1.75, perspective: 1600 }}>
          <div style={{ position: "absolute", inset: 0, background: "#8c5a2b", filter: R, borderRadius: 8 }} />
          <div style={{ position: "absolute", left: "8%", right: "8%", top: "5%", bottom: 0, background: "#ffe39a" }} />
          <div style={{ position: "absolute", left: "8%", right: "8%", top: "5%", bottom: 0, transformOrigin: "0 50%", transform: `rotateY(${-a * 72}deg)` }}>
            <div style={{ position: "absolute", inset: 0, background: el.color ?? COLORES.verde, filter: R }} />
            <div style={{ position: "absolute", left: "14%", right: "14%", top: "56%", bottom: "8%", border: "8px solid rgba(0,0,0,.16)" }} />
            <div style={{ position: "absolute", right: "7%", top: "50%", width: w * 0.09, height: w * 0.09, borderRadius: "50%", background: COLORES.mostaza }} />
            {el.letrero && (
              <div style={{ position: "absolute", left: "9%", right: "9%", top: "13%", rotate: "-4deg", background: COLORES.crema, filter: R, padding: "10px 8px 14px", fontFamily: pincel, fontSize: w * 0.155, lineHeight: 1.05, textAlign: "center", color: "#c8372d" }}>{el.letrero}</div>
            )}
          </div>
        </div>
      );
    }
    case "documento":
      return (
        <Hoja style={{ padding: "30px 34px 36px", rotate: "2deg" }}>
          {el.texto && <div style={{ fontFamily: pincel, fontSize: 64, color: TINTA, lineHeight: 1.05, marginBottom: 16 }}>{el.texto}</div>}
          {(el.lineas ?? []).map((l, k) => (
            <div key={k} style={{ fontFamily: sans, fontWeight: 600, fontSize: 34 * (el.escala ?? 1), color: "#5b5248", lineHeight: 1.3, marginTop: 6, opacity: interpolate(frame, [tLineas[k] ?? 0, (tLineas[k] ?? 0) + 6], [el.lineasEn ? 0 : 1, 1], clamp) }}>{l}</div>
          ))}
          {!el.lineas && [100, 86, 92, 60].map((x, k) => <div key={k} style={{ height: 10, width: `${x}%`, background: "#d8ccb6", marginTop: 16, borderRadius: 5 }} />)}
          {el.sello && sello > 0.001 && (
            <div style={{ position: "absolute", left: 0, right: 0, bottom: -30, display: "flex", justifyContent: "center" }}>
              <div style={{ border: "7px solid #c8372d", color: "#c8372d", background: COLORES.crema, fontFamily: anton, fontSize: 64, lineHeight: 1.2, padding: "0 20px", whiteSpace: "nowrap", filter: R, opacity: interpolate(sello, [0, 0.4], [0, 1], clamp), transform: `rotate(-8deg) scale(${interpolate(sello, [0, 1], [2.2, 1])})` }}>{el.sello}</div>
            </div>
          )}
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
    case "retrato":
      return (
        <Hoja style={{ padding: w * 0.06, rotate: `${-3 + Math.sin(frame / 28) * 1.2}deg`, transformOrigin: "50% 0" }}>
          <div style={{ height: w * 0.92, overflow: "hidden", background: el.color ?? "#d9b8a0", position: "relative" }}>
            <div style={{ position: "absolute", left: "8%", width: "84%", top: "8%" }}>
              <Persona genero={el.genero === "el" || el.genero === "nino" ? "el" : "ella"} ropa={el.ropa} pelo={el.pelo} filtro={R} style={full} />
            </div>
          </div>
          <div style={{ fontFamily: pincel, fontSize: w * 0.17, color: TINTA, textAlign: "center", lineHeight: 1.2, marginTop: w * 0.03 }}>{el.texto}</div>
        </Hoja>
      );
    case "puesto":
      return (
        <svg viewBox="0 0 400 312" style={full}>
          <g filter={R}>
            <rect x="40" y="70" width="12" height="240" fill="#6b3f1d" />
            <rect x="348" y="70" width="12" height="240" fill="#6b3f1d" />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
              <path key={k} d={`M${20 + k * 45} 40 L${65 + k * 45} 40 L${65 + k * 45} 92 Q${42 + k * 45} 112 ${20 + k * 45} 92 Z`} fill={k % 2 ? COLORES.crema : el.color ?? COLORES.rosa} />
            ))}
            <rect x="10" y="20" width="380" height="26" rx="6" fill={el.color ?? COLORES.rosa} />
            <rect x="24" y="200" width="352" height="30" fill="#8c5a2b" />
            <rect x="40" y="230" width="320" height="80" fill="#a8743f" />
            {[0, 1, 2, 3].map((k) => <circle key={k} cx={90 + k * 72} cy={184} r={22} fill={[COLORES.mostaza, COLORES.verde, COLORES.terracota, COLORES.marino][k]} />)}
          </g>
        </svg>
      );
    case "reja": {
      // Barrotes de cárcel; con `abre` se corren hacia los lados.
      const a = spring({ frame: frame - tAbre, fps, config: { damping: 16, mass: 1.1 } });
      return (
        <div style={{ position: "relative", height: w * 1.05, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 26, background: "#4a4f55", filter: R, borderRadius: 6, zIndex: 2, opacity: 1 - a }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 26, background: "#4a4f55", filter: R, borderRadius: 6, zIndex: 2, opacity: 1 - a }} />
          {[0, 1].map((lado) => (
            <div key={lado} style={{ position: "absolute", top: 0, bottom: 0, width: "50%", left: lado ? "50%" : 0, translate: `${(lado ? 1 : -1) * a * w * 0.55}px 0` }}>
              {[0, 1, 2, 3].map((k) => (
                <div key={k} style={{ position: "absolute", top: 0, bottom: 0, width: w * 0.045, left: `${(lado ? 6 : 14) + k * 24}%`, background: "#5d636a", filter: R, borderRadius: 8 }} />
              ))}
            </div>
          ))}
        </div>
      );
    }
    case "periodico":
      return (
        <Hoja style={{ padding: "22px 30px 28px", rotate: "-3deg" }} color="#f3eee2">
          <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 58, color: TINTA, textAlign: "center", borderBottom: `5px solid ${TINTA}`, paddingBottom: 6 }}>EL DIARIO</div>
          {el.texto && <div style={{ fontFamily: anton, fontSize: 48, color: TINTA, lineHeight: 1.1, marginTop: 14 }}>{el.texto}</div>}
          <div style={{ display: "flex", gap: 18, marginTop: 16 }}>
            <div style={{ flex: "0 0 56%", height: w * 0.36, background: "#cfc7b6", position: "relative", overflow: "hidden" }}>
              {[0, 1, 2].map((k) => (
                <div key={k} style={{ position: "absolute", bottom: -w * 0.04, left: `${6 + k * 31}%`, width: "28%" }}>
                  <Persona genero={k === 1 ? "el" : "ella"} tinta="#8a8172" style={full} />
                </div>
              ))}
              {el.sello && <div style={{ position: "absolute", left: "34%", top: "8%", width: "32%", height: "84%", border: "6px solid #c8372d", borderRadius: "50%", opacity: interpolate(sello, [0, 0.4], [0, 1], clamp) }} />}
            </div>
            <div style={{ flex: 1 }}>{[100, 90, 96, 70, 88, 60].map((x, k) => <div key={k} style={{ height: 9, width: `${x}%`, background: "#c9bfab", marginTop: k ? 14 : 4, borderRadius: 4 }} />)}</div>
          </div>
        </Hoja>
      );
    case "muneca":
      // Muñeca de tela (la artesanía que hacía la protagonista)
      return (
        <svg viewBox="0 0 120 180" style={{ ...full, rotate: `${Math.sin(frame / 18) * 3}deg` }}>
          <g filter={R}>
            <path d="M60 70 L104 176 L16 176 Z" fill={el.color ?? COLORES.rosa} />
            <path d="M30 136 L90 136 L96 150 L24 150 Z" fill={COLORES.verde} />
            <circle cx="60" cy="46" r="28" fill="#8c5a3c" />
            <path d="M30 40 C32 10 88 10 90 40 C76 28 44 28 30 40 Z" fill="#2b2523" />
            {[0, 1, 2].map((k) => <circle key={k} cx={40 + k * 20} cy={18} r={7} fill={[COLORES.mostaza, COLORES.terracota, COLORES.verde][k]} />)}
            <circle cx="50" cy="48" r="3" fill="#2b2523" />
            <circle cx="70" cy="48" r="3" fill="#2b2523" />
            <path d="M52 58 Q60 64 68 58" stroke="#2b2523" strokeWidth="3" fill="none" />
          </g>
        </svg>
      );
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

/** Bebé envuelto, en brazos de una persona (campo `carga: "bebe"`). */
const Bebe: React.FC<{ w: number; p: number }> = ({ w, p }) => (
  <svg viewBox="0 0 120 90" style={{ position: "absolute", left: w * 0.2, top: w * 0.76, width: w * 0.62, scale: `${p}`, opacity: p > 0.01 ? 1 : 0 }}>
    <g filter={R}>
      <ellipse cx="62" cy="52" rx="52" ry="30" fill={COLORES.crema} />
      <circle cx="30" cy="40" r="20" fill="#e7b48f" />
      <path d="M12 36 C14 18 46 16 50 34 C40 28 22 28 12 36 Z" fill="#2b2523" />
      <rect x="4" y="60" width="112" height="22" rx="11" fill="#e7b48f" />
    </g>
  </svg>
);

export const Etiqueta: React.FC<{ texto: string; y: number }> = ({ texto, y }) => (
  <div style={{ position: "absolute", left: -60, right: -60, top: y, display: "flex", justifyContent: "center" }}>
    <Hoja style={{ padding: "2px 24px 6px", rotate: "-3deg" }}>
      <div style={{ fontFamily: pincel, fontSize: 64, color: COLORES.marino, whiteSpace: "nowrap" }}>{texto}</div>
    </Hoja>
  </div>
);

