import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C } from "../brand";

/** Fondo de marca: papel claro con manchas difuminadas (como el hero de la web). */
export const Fondo: React.FC<{ oscuro?: boolean }> = ({ oscuro }) => {
  const f = useCurrentFrame();
  const dx = Math.sin(f / 90) * 60;
  const dy = Math.cos(f / 110) * 50;
  return (
    <AbsoluteFill style={{ backgroundColor: oscuro ? C.primaryDeep : C.paper, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute", width: 1400, height: 1100, left: -160 + dx, top: -620 + dy,
          borderRadius: "50%", filter: "blur(140px)", opacity: oscuro ? 0.55 : 0.2,
          background: "radial-gradient(47% 60% at 40% 40%, #8868ff 0%, #9e32fc 45%, #593afd 80%, #0044ff 100%)",
        }}
      />
      <div
        style={{
          position: "absolute", width: 620, height: 620, right: -200 - dx, top: 520 + dy,
          borderRadius: "50%", background: C.orchid, filter: "blur(160px)", opacity: oscuro ? 0.35 : 0.16,
        }}
      />
      <div
        style={{
          position: "absolute", width: 620, height: 620, left: -260 + dy, bottom: -120 - dx,
          borderRadius: "50%", background: C.sky, filter: "blur(170px)", opacity: oscuro ? 0.25 : 0.2,
        }}
      />
      {/* retícula sutil */}
      <AbsoluteFill
        style={{
          opacity: interpolate(f, [0, 30], [0, oscuro ? 0.08 : 0.35], { extrapolateRight: "clamp" }),
          backgroundImage: `linear-gradient(${oscuro ? "#fff" : C.line} 1px, transparent 1px), linear-gradient(90deg, ${oscuro ? "#fff" : C.line} 1px, transparent 1px)`,
          backgroundSize: "90px 90px",
          maskImage: "radial-gradient(ellipse at 50% 40%, black 20%, transparent 75%)",
        }}
      />
    </AbsoluteFill>
  );
};
