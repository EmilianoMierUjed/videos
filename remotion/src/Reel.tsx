import { Audio } from "@remotion/media";
import {
  AbsoluteFill, CalculateMetadataFunction, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { clamp } from "./anim";
import { C } from "./brand";
import { Fondo } from "./components/Fondo";
import { Logo } from "./components/Logo";
import { Subtitulos } from "./components/Subtitulos";
import { Chat } from "./escenas/Chat";
import { Cifras } from "./escenas/Cifras";
import { Comparacion } from "./escenas/Comparacion";
import { Cta } from "./escenas/Cta";
import { Gancho } from "./escenas/Gancho";
import { Problema } from "./escenas/Problema";
import { Texto } from "./escenas/Texto";
import { Agente } from "./vertical/Agente";
import { Bases } from "./vertical/Bases";
import { Circuito } from "./vertical/Circuito";
import { Convencional } from "./vertical/Convencional";
import { Empieza } from "./vertical/Empieza";
import { Grafo } from "./vertical/Grafo";
import { QueEs } from "./vertical/QueEs";
import { Superadas } from "./vertical/Superadas";
import type { EscenaRender, Palabra, Reel as ReelData } from "./types";

export type ReelProps = { slug: string; reel?: ReelData };

export const FPS = 30;
const PAUSA_MS = 250;

/** Frames de cada escena: duración de su voz + pausa. */
export const tiempos = (escenas: { durationMs: number; pausaMs?: number }[], fps: number) => {
  let from = 0;
  return escenas.map((e) => {
    const dur = Math.max(Math.round(((e.durationMs + (e.pausaMs ?? PAUSA_MS)) / 1000) * fps), 12);
    const t = { from, dur };
    from += dur;
    return t;
  });
};

export const calcularReel: CalculateMetadataFunction<ReelProps> = async ({ props }) => {
  const reel: ReelData = props.reel ?? (await fetch(staticFile(`audio/${props.slug}/reel.json`)).then((r) => r.json()));
  const t = tiempos(reel.escenas, FPS);
  const last = t[t.length - 1];
  return { durationInFrames: last.from + last.dur, props: { ...props, reel } };
};

const subtitulosPorDefecto = (e: EscenaRender) => e.subtitulos ?? !["gancho", "cta"].includes(e.tipo);

export const Reel: React.FC<ReelProps> = ({ reel }) => {
  const { fps } = useVideoConfig();
  if (!reel) return null;
  const t = tiempos(reel.escenas, fps);

  // palabras en tiempo absoluto para los subtítulos
  const words: Palabra[] = reel.escenas.flatMap((e, i) =>
    subtitulosPorDefecto(e)
      ? e.words.map((w) => ({ ...w, startMs: w.startMs + (t[i].from / fps) * 1000, endMs: w.endMs + (t[i].from / fps) * 1000 }))
      : [],
  );
  const ctaIndex = reel.escenas.findIndex((e) => e.tipo === "cta");

  return (
    <AbsoluteFill style={{ backgroundColor: C.paper }}>
      <Fondo />
      {reel.escenas.map((e, i) => (
        <Sequence key={i} name={`${i} ${e.tipo}`} from={t[i].from} durationInFrames={t[i].dur}>
          {e.tipo === "cta" && <FundidoOscuro />}
          <Salida dur={t[i].dur} ultima={i === reel.escenas.length - 1}>
            <Escena e={e} dur={t[i].dur} />
          </Salida>
          {e.audio && <Audio src={staticFile(e.audio)} />}
        </Sequence>
      ))}
      {/* marca de agua arriba, salvo en el cierre */}
      <Sequence durationInFrames={ctaIndex >= 0 ? t[ctaIndex].from : undefined} layout="none">
        <Logo size={34} style={{ position: "absolute", top: 120, left: 80, opacity: 0.85 }} />
      </Sequence>
      <Subtitulos words={words} />
      {reel.musica && <Audio src={staticFile(reel.musica.src)} volume={reel.musica.volumen ?? 0.08} />}
    </AbsoluteFill>
  );
};

const Escena: React.FC<{ e: EscenaRender; dur: number }> = ({ e, dur }) => {
  switch (e.tipo) {
    case "gancho": return <Gancho kicker={e.kicker} titulo={e.titulo} resaltar={e.resaltar} />;
    case "problema": return <Problema titulo={e.titulo} items={e.items} durationInFrames={dur} />;
    case "chat": return <Chat pregunta={e.pregunta} respuesta={e.respuesta} citas={e.citas} durationInFrames={dur} />;
    case "cifras": return <Cifras titulo={e.titulo} cifras={e.cifras} />;
    case "texto": return <Texto kicker={e.kicker} titulo={e.titulo} subtitulo={e.subtitulo} resaltar={e.resaltar} />;
    case "cta": return <Cta titulo={e.titulo} subtitulo={e.subtitulo} boton={e.boton} />;
    case "comparacion":
      return <Comparacion pregunta={e.pregunta} web={e.web} consulto={e.consulto} claves={e.claves} words={e.words} durationInFrames={dur} />;
    case "quees": return <QueEs words={e.words} />;
    case "bases": return <Bases words={e.words} />;
    case "grafo": return <Grafo words={e.words} />;
    case "superadas": return <Superadas words={e.words} />;
    case "circuito": return <Circuito words={e.words} />;
    case "convencional": return <Convencional words={e.words} />;
    case "agente": return <Agente words={e.words} dur={dur} />;
    case "empieza": return <Empieza words={e.words} />;
  }
};

/** Desvanece y empuja la escena hacia arriba en sus últimos frames. */
const Salida: React.FC<{ dur: number; ultima: boolean; children: React.ReactNode }> = ({ dur, ultima, children }) => {
  const f = useCurrentFrame();
  const p = ultima ? 0 : interpolate(f, [dur - 7, dur], [0, 1], clamp);
  return <AbsoluteFill style={{ opacity: 1 - p, transform: `translateY(${-60 * p}px)` }}>{children}</AbsoluteFill>;
};

const FundidoOscuro = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: interpolate(f, [0, 8], [0, 1], clamp) }}>
      <Fondo oscuro />
    </AbsoluteFill>
  );
};
