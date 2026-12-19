// Piezas compartidas por los estilos de la serie de redes (historias de sentencias).
import { Audio } from "@remotion/media";
import {
  CalculateMetadataFunction, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { paginar } from "../components/Subtitulos";
import { FPS, tiempos } from "../Reel";
import type { EscenaRender, Palabra, Reel } from "../types";

export type EstiloProps = { slug: string; reel?: Reel };
export type Beat = { e: EscenaRender & { id?: string }; dur: number; i: number };

/** Frames de silencio al final para que el remate respire. */
export const COLA = 24;

export const calcularEstilo: CalculateMetadataFunction<EstiloProps> = async ({ props }) => {
  const reel: Reel = props.reel ?? (await fetch(staticFile(`audio/${props.slug}/reel.json`)).then((r) => r.json()));
  const t = tiempos(reel.escenas, FPS);
  const last = t[t.length - 1];
  return { durationInFrames: last.from + last.dur + COLA, props: { ...props, reel } };
};

/** Monta cada escena en su Sequence con su voz; `render` dibuja el beat. */
export const Beats: React.FC<{ reel: Reel; render: (b: Beat) => React.ReactNode }> = ({ reel, render }) => {
  const { fps } = useVideoConfig();
  const t = tiempos(reel.escenas, fps);
  return (
    <>
      {reel.escenas.map((e, i) => {
        const dur = t[i].dur + (i === reel.escenas.length - 1 ? COLA : 0);
        return (
          <Sequence key={i} name={`${i} ${(e as Beat["e"]).id ?? e.tipo}`} from={t[i].from} durationInFrames={dur}>
            {render({ e, dur, i })}
            {e.audio && <Audio src={staticFile(e.audio)} />}
          </Sequence>
        );
      })}
    </>
  );
};

/** Palabras de todo el video en ms absolutos (para subtítulos). */
export const palabrasAbsolutas = (reel: Reel, fps: number): Palabra[] => {
  const t = tiempos(reel.escenas, fps);
  return reel.escenas.flatMap((e, i) =>
    e.words.map((w) => ({ ...w, startMs: w.startMs + (t[i].from / fps) * 1000, endMs: w.endMs + (t[i].from / fps) * 1000 })),
  );
};

/** Página de subtítulos vigente; cada estilo decide cómo dibujarla. */
export const usePagina = (words: Palabra[], maxPalabras = 4, maxChars = 22) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const pags = paginar(words, maxPalabras, maxChars);
  const k = pags.findIndex((p, i) => {
    const fin = pags[i + 1] ? pags[i + 1][0].startMs : p[p.length - 1].endMs + 500;
    return ms >= p[0].startMs - 60 && ms < fin;
  });
  if (k < 0) return null;
  const pag = pags[k];
  const entrada = interpolate(ms, [pag[0].startMs - 60, pag[0].startMs + 100], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const activa = (i: number) => ms >= pag[i].startMs - 30 && ms < (pag[i + 1]?.startMs ?? pag[i].endMs + 500);
  return { pag, k, entrada, activa };
};

/** Pseudoaleatorio determinista (mismo resultado en cada frame/render). */
export const azar = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Sacudida que decae a partir del frame `desde`. */
export const sacudida = (frame: number, desde: number, fuerza = 14, dura = 12) => {
  const t = frame - desde;
  if (t < 0 || t > dura) return { x: 0, y: 0 };
  const k = 1 - t / dura;
  return { x: Math.sin(t * 2.7) * fuerza * k, y: Math.cos(t * 3.3) * fuerza * 0.6 * k };
};
