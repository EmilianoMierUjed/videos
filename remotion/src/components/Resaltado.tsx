import { C } from "../brand";

/** Pinta en morado las palabras indicadas en `resaltar` (sin importar mayúsculas/acentos de puntuación). */
export const Resaltado: React.FC<{ texto: string; resaltar?: string[]; color?: string }> = ({
  texto, resaltar = [], color = C.primary,
}) => {
  if (!resaltar.length) return <>{texto}</>;
  const esc = resaltar.map((r) => r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const partes = texto.split(new RegExp(`(${esc.join("|")})`, "gi"));
  return (
    <>
      {partes.map((p, i) =>
        resaltar.some((r) => r.toLowerCase() === p.toLowerCase()) ? (
          <span key={i} style={{ color, fontStyle: "italic" }}>{p}</span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
};
