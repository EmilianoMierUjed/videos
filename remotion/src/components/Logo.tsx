import { Img, staticFile } from "remotion";
import { C } from "../brand";
import { serif } from "../fonts";

export const Logo: React.FC<{ size?: number; color?: string; style?: React.CSSProperties }> = ({
  size = 44, color = C.ink, style,
}) => (
  <div style={{ display: "flex", alignItems: "center", gap: size * 0.32, ...style }}>
    <Img src={staticFile("brand/consulto-icon.svg")} style={{ width: size * 1.15, height: size * 1.15 }} />
    <span style={{ fontFamily: serif, fontWeight: 600, fontSize: size, letterSpacing: size * 0.06, color }}>
      CONSULTO
    </span>
  </div>
);
