import { Composition } from "remotion";
import { calcularExplicativo, Explicativo, type ExplicativoProps } from "./Explicativo";
import { calcularEstilo, type EstiloProps } from "./estilos/comun";
import { EstiloCollage } from "./estilos/Collage";
import { EstiloPapel } from "./estilos/Papel";
import { EstiloTipo } from "./estilos/Tipo";
import { Historia } from "./historia/Historia";
import { calcularReel, FPS, Reel, type ReelProps } from "./Reel";

// Estilos de la serie de historias (9:16). Misma voz y guion, distinto look.
const ESTILOS = { EstiloPapel, EstiloCollage, EstiloTipo };

// El guion se elige con --props='{"slug":"<slug>"}' (ver scripts/reel.sh).
export const RemotionRoot: React.FC = () => (
  <>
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
    <Composition
      id="Explicativo"
      component={Explicativo}
      width={1920}
      height={1080}
      fps={FPS}
      durationInFrames={FPS * 180}
      defaultProps={{ slug: "explicativo-consulto" } satisfies ExplicativoProps}
      calculateMetadata={calcularExplicativo}
    />
    <Composition
      id="Historia"
      component={Historia}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={FPS * 60}
      defaultProps={{ slug: "historia-ejemplo" } satisfies EstiloProps}
      calculateMetadata={calcularEstilo}
    />
    {Object.entries(ESTILOS).map(([id, comp]) => (
      <Composition
        key={id}
        id={id}
        component={comp}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={FPS * 15}
        defaultProps={{ slug: "estilos-gancho" } satisfies EstiloProps}
        calculateMetadata={calcularEstilo}
      />
    ))}
  </>
);
