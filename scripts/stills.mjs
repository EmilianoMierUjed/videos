// Hoja de contacto: un frame por escena (al 70 %) en una sola imagen, para revisar desde el celular.
// Empaqueta Remotion una sola vez (mucho más rápido que un `remotion still` por frame).
// Uso: node scripts/stills.mjs <Composicion> <slug> <salida.jpg>
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const RM = join(ROOT, "remotion");
const req = createRequire(join(RM, "package.json"));
const { bundle } = req("@remotion/bundler");
const { selectComposition, renderStill } = req("@remotion/renderer");

const [id, slug, salida] = process.argv.slice(2);
const reel = JSON.parse(readFileSync(join(RM, "public/audio", slug, "reel.json"), "utf8"));
const frames = [];
let f = 0;
for (const e of reel.escenas) {
  const d = Math.max(Math.round(((e.durationMs + (e.pausaMs ?? 250)) / 1000) * 30), 12);
  frames.push(f + Math.round(d * 0.7));
  f += d;
}

const serveUrl = await bundle({ entryPoint: join(RM, "src/index.ts"), publicDir: join(RM, "public") });
const inputProps = { slug };
const composition = await selectComposition({ serveUrl, id, inputProps });
const tmp = mkdtempSync(join(tmpdir(), "stills-"));
const pngs = [];
for (const [i, frame] of frames.entries()) {
  const output = join(tmp, `${i}.png`);
  await renderStill({ serveUrl, composition, frame: Math.min(frame, composition.durationInFrames - 1), output, inputProps, imageFormat: "png" });
  pngs.push(output);
}

// Rejilla: 3 columnas en 16:9, 4 en vertical
const vertical = composition.height > composition.width;
const cols = Math.min(vertical ? 4 : 3, pngs.length);
const [w, h] = vertical ? [540, 960] : [960, 540];
const layout = pngs.map((_, i) => `${(i % cols) * w}_${Math.floor(i / cols) * h}`).join("|");
const filtro = pngs.map((_, i) => `[${i}:v]scale=${w}:${h}[s${i}]`).join(";") + ";" +
  pngs.map((_, i) => `[s${i}]`).join("") + (pngs.length > 1 ? `xstack=inputs=${pngs.length}:layout=${layout}:fill=0xe8dcc8` : "null");
execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...pngs.flatMap((p) => ["-i", p]), "-filter_complex", filtro, "-q:v", "4", salida]);
rmSync(tmp, { recursive: true, force: true });
console.log(`✔ ${salida} (${pngs.length} escenas, frames ${frames.join(" ")})`);
