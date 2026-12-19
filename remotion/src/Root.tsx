import { Composition } from "remotion";
import { calcularReel, FPS, Reel, type ReelProps } from "./Reel";

// El guion se elige con --props='{"slug":"<slug>"}' (ver scripts/reel.sh).
export const RemotionRoot: React.FC = () => (
  <Composition
    id="Reel"
    component={Reel}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={FPS * 30}
    defaultProps={{ slug: "demo-consulto" } satisfies ReelProps}
    calculateMetadata={calcularReel}
  />
);
