import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

/** Entrada con resorte: 0 -> 1 a partir de `delay` frames. */
export const useEntrada = (delay = 0, damping = 18) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, mass: 0.7 } });
};

/** Estilo típico de aparición: sube y se desvanece hacia dentro. */
export const aparece = (p: number, dist = 40): React.CSSProperties => ({
  opacity: interpolate(p, [0, 1], [0, 1]),
  transform: `translateY(${interpolate(p, [0, 1], [dist, 0])}px)`,
});

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
