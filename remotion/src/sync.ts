import { useVideoConfig } from "remotion";
import type { Palabra } from "./types";

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");

/**
 * Frame (relativo a la escena) en que la voz dice `palabra` (la n-ésima vez si se indica).
 * Así las animaciones caen justo cuando el narrador lo menciona. Si no la encuentra, usa `respaldo`.
 */
export const useMomento = (words: Palabra[], palabra: string, respaldo: number, n = 1, adelanto = 4) => {
  const { fps } = useVideoConfig();
  const objetivo = norm(palabra);
  let visto = 0;
  for (const w of words) {
    if (norm(w.text).startsWith(objetivo)) {
      visto++;
      if (visto === n) return Math.max(0, Math.round((w.startMs / 1000) * fps) - adelanto);
    }
  }
  return respaldo;
};

/** Versión no-hook para listas: devuelve el frame de cada palabra pedida. */
export const momentos = (words: Palabra[], fps: number, palabras: string[], respaldo: (i: number) => number) => {
  const usados = new Set<number>();
  return palabras.map((p, i) => {
    const o = norm(p);
    const idx = words.findIndex((w, k) => !usados.has(k) && norm(w.text).startsWith(o));
    if (idx < 0) return respaldo(i);
    usados.add(idx);
    return Math.max(0, Math.round((words[idx].startMs / 1000) * fps) - 4);
  });
};
