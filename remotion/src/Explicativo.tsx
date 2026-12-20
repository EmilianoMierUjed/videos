import { Audio } from "@remotion/media";
import {
  AbsoluteFill, CalculateMetadataFunction, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { clamp, useEntrada } from "./anim";
import { C } from "./brand";
import { Fondo } from "./components/Fondo";
import { Logo } from "./components/Logo";
import { Subtitulos } from "./components/Subtitulos";
import { Agente } from "./explicativo/Agente";
import { Bases } from "./explicativo/Bases";
import { Circuito } from "./explicativo/Circuito";
import { Convencional } from "./explicativo/Convencional";
import { Empieza } from "./explicativo/Empieza";
import { Grafo } from "./explicativo/Grafo";
import { Portada } from "./explicativo/Portada";
import { Problema } from "./explicativo/Problema";
import { QueEs } from "./explicativo/QueEs";
import { Superadas } from "./explicativo/Superadas";
import { Verificable } from "./explicativo/Verificable";
import { sans } from "./fonts";
import { FPS, tiempos } from "./Reel";
import type { EscenaExplicativo, Explicativo as Data, Palabra } from "./types";

export type ExplicativoProps = { slug: string; video?: Data };

export const calcularExplicativo: CalculateMetadataFunction<ExplicativoProps> = async ({ props }) => {
  const video: Data = props.video ?? (await fetch(staticFile(`audio/${props.slug}/reel.json`)).then((r) => r.json()));
  const t = tiempos(video.escenas, FPS);
  const last = t[t.length - 1];
  return { durationInFrames: last.from + last.dur, props: { ...props, video } };
};

export const Explicativo: React.FC<ExplicativoProps> = ({ video }) => {
  const { fps, durationInFrames } = useVideoConfig();
  if (!video) return null;
  const t = tiempos(video.escenas, fps);
  const words: Palabra[] = video.escenas.flatMap((e, i) =>
    e.subtitulos === false ? [] : e.words.map((w) => ({ ...w, startMs: w.startMs + (t[i].from / fps) * 1000, endMs: w.endMs + (t[i].from / fps) * 1000 })),
  );
  const vol = video.musica?.volumen ?? 0.08;
  return (
    <AbsoluteFill style={{ backgroundColor: C.paper }}>
      <Fondo />
      {video.escenas.map((e, i) => (
        <Sequence key={i} name={`${i} ${e.tipo}`} from={t[i].from} durationInFrames={t[i].dur}>
          <Transicion dur={t[i].dur} primera={i === 0} ultima={i === video.escenas.length - 1}>
            <Escena e={e} dur={t[i].dur} />
          </Transicion>
          {e.audio && <Audio src={staticFile(e.audio)} />}
        </Sequence>
      ))}
      <Cabecera escenas={video.escenas} t={t} />
      <Subtitulos words={words} top={918} fontSize={38} maxPalabras={7} maxChars={46} side={200} />
      <Progreso escenas={video.escenas} t={t} total={durationInFrames} />
      {video.musica && (
        <Audio
          src={staticFile(video.musica.src)}
          volume={(f) => interpolate(f, [0, fps * 2, durationInFrames - fps * 4, durationInFrames], [0, vol, vol, 0], clamp)}
        />
      )}
    </AbsoluteFill>
  );
};

const Escena: React.FC<{ e: EscenaExplicativo; dur: number }> = ({ e, dur }) => {
  const w = e.words;
  switch (e.tipo) {
    case "portada": return <Portada words={w} />;
    case "problema": return <Problema words={w} titulo={e.titulo ?? ""} items={e.items ?? []} />;
    case "quees": return <QueEs words={w} />;
    case "bases": return <Bases words={w} />;
    case "grafo": return <Grafo words={w} />;
    case "superadas": return <Superadas words={w} />;
    case "circuito": return <Circuito words={w} />;
    case "convencional": return <Convencional words={w} />;
    case "agente": return <Agente words={w} dur={dur} />;
    case "verificable": return <Verificable words={w} />;
    case "empieza": return <Empieza words={w} />;
    default: return null;
  }
};

/** Entrada y salida suaves entre escenas. */
const Transicion: React.FC<{ dur: number; primera: boolean; ultima: boolean; children: React.ReactNode }> = ({ dur, primera, ultima, children }) => {
  const f = useCurrentFrame();
  const entra = primera ? 1 : interpolate(f, [0, 8], [0, 1], clamp);
  const sale = ultima ? 0 : interpolate(f, [dur - 8, dur], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: entra * (1 - sale), transform: `translateX(${(1 - entra) * 40 - sale * 40}px)`, filter: `blur(${sale * 6}px)` }}>
      {children}
    </AbsoluteFill>
  );
};

/** Logo + capítulo actual arriba a la izquierda (no en portada ni cierre). */
const Cabecera: React.FC<{ escenas: EscenaExplicativo[]; t: { from: number; dur: number }[] }> = ({ escenas, t }) => {
  const f = useCurrentFrame();
  const i = t.findIndex((x) => f >= x.from && f < x.from + x.dur);
  const e = escenas[i];
  if (!e || e.tipo === "portada" || e.tipo === "empieza") return null;
  return (
    <div style={{ position: "absolute", top: 52, left: 140, right: 140, display: "flex", alignItems: "center", gap: 22 }}>
      <Logo size={26} />
      <span style={{ width: 2, height: 26, background: C.line }} />
      <CapituloLabel key={i} texto={e.capitulo ?? ""} />
    </div>
  );
};

const CapituloLabel: React.FC<{ texto: string }> = ({ texto }) => {
  const p = useEntrada(0);
  return <span style={{ opacity: p, fontFamily: sans, fontWeight: 600, fontSize: 24, color: C.muted }}>{texto}</span>;
};

/** Barra de progreso segmentada por capítulo, como los capítulos de YouTube. */
const Progreso: React.FC<{ escenas: EscenaExplicativo[]; t: { from: number; dur: number }[]; total: number }> = ({ t, total }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 8, display: "flex", gap: 4 }}>
      {t.map((x, i) => {
        const p = interpolate(f, [x.from, x.from + x.dur], [0, 1], clamp);
        return (
          <div key={i} style={{ flex: x.dur / total, background: "rgba(101,58,255,0.15)" }}>
            <div style={{ height: "100%", width: `${p * 100}%`, background: C.primary }} />
          </div>
        );
      })}
    </div>
  );
};
