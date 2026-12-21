export type Palabra = { text: string; startMs: number; endMs: number };

export type Cita = {
  tipo: string; // "Jurisprudencia" | "Tesis aislada" | "Ley" | "Corte IDH" ...
  rubro: string;
  registro?: string; // registro digital
  fuente?: string; // "Primera Sala · 11a Época"
  url?: string;
};

type Base = {
  voz?: string; // lo que dice la voz en off ([escrito|dicho] para pronunciaciones)
  subtitulos?: boolean; // mostrar subtítulos palabra por palabra
  duracionMs?: number; // duración si la escena no tiene voz
  pausaMs?: number; // silencio extra al final de la escena (default 250)
};

export type Escena = Base &
  (
    | { tipo: "gancho"; kicker?: string; titulo: string; resaltar?: string[] }
    | { tipo: "problema"; titulo: string; items: string[] }
    | { tipo: "chat"; pregunta: string; respuesta: string; citas?: Cita[] }
    | { tipo: "cifras"; titulo?: string; cifras: { valor: number; sufijo?: string; etiqueta: string }[] }
    | { tipo: "texto"; kicker?: string; titulo: string; subtitulo?: string; resaltar?: string[] }
    | { tipo: "cta"; titulo: string; subtitulo?: string; boton?: string }
    | {
        tipo: "comparacion"; // misma pregunta: IA con búsqueda web (arriba) vs IA con Consulto (abajo)
        pregunta: string;
        web: { etiqueta?: string; respuesta: string; cita?: Cita; alerta?: string; sello?: string };
        consulto: { etiqueta?: string; respuesta: string; cita?: Cita };
        claves?: { web?: string; alerta?: string; consulto?: string }; // palabras de la voz que disparan cada momento
      }
    // escenas verticales que venden Consulto (contenido fijo en remotion/src/vertical; se sincronizan con palabras clave de la voz)
    | { tipo: "quees" | "bases" | "grafo" | "superadas" | "circuito" | "convencional" | "agente" | "empieza" }
  );

export type EscenaRender = Escena & {
  audio: string | null;
  words: Palabra[];
  durationMs: number;
};

export type Reel = {
  slug: string;
  aviso?: string; // historia: nota pequeña al inicio ("Narración basada en la sentencia")
  tono?: "dia" | "noche"; // solo formato "historia"
  titulo?: string;
  musica?: { src: string; volumen?: number };
  escenas: EscenaRender[];
};

/** Escena del video explicativo 16:9 (el contenido visual vive en cada componente). */
export type EscenaExplicativo = {
  tipo: string;
  capitulo?: string;
  titulo?: string;
  items?: string[];
  voz?: string;
  pausaMs?: number;
  subtitulos?: boolean;
  audio: string | null;
  words: Palabra[];
  durationMs: number;
};

export type Explicativo = {
  slug: string;
  titulo?: string;
  musica?: { src: string; volumen?: number };
  escenas: EscenaExplicativo[];
};
