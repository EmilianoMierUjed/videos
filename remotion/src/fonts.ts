// Fuentes de la web de Consulto (Lora, Inter, Roboto Mono), servidas desde public/fonts
// para que el render no dependa de Google Fonts ni de la red.
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const carga = (family: string, file: string, weight: string, style = "normal") =>
  loadFont({ family, url: staticFile(`fonts/${file}`), weight, style, format: "woff2" });

["500", "600", "700"].forEach((w) => carga("Lora", `lora-latin-${w}-normal.woff2`, w));
carga("Lora", "lora-latin-600-italic.woff2", "600", "italic");
["400", "500", "600", "700", "800"].forEach((w) => carga("Inter", `inter-latin-${w}-normal.woff2`, w));
["400", "500"].forEach((w) => carga("Roboto Mono", `roboto-mono-latin-${w}-normal.woff2`, w));

export const serif = "Lora, Georgia, serif";
export const sans = "Inter, system-ui, sans-serif";
export const mono = "'Roboto Mono', monospace";

// Fuentes de display para las series de redes (OFL / Apache 2.0, licencias en public/fonts)
carga("Anton", "anton-latin-400-normal.woff2", "400");
carga("Special Elite", "special-elite-latin-400-normal.woff2", "400");
carga("Caveat Brush", "caveat-brush-latin-400-normal.woff2", "400");
carga("Permanent Marker", "permanent-marker-latin-400-normal.woff2", "400");

export const anton = "Anton, Impact, sans-serif";
export const maquina = "'Special Elite', 'Courier New', monospace";
export const pincel = "'Caveat Brush', cursive";
export const marcador = "'Permanent Marker', cursive";
