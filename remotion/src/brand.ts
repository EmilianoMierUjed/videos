// Identidad visual de Consulto, tomada del CSS de https://consulto.page
export const C = {
  primary: "#653aff", // --color-primary-550
  primaryDark: "#3f19c2", // --color-primary-750
  primaryDeep: "#110442", // --color-primary-950
  primarySoft: "#e2dbff", // --color-primary-150
  primaryTint: "#f2effc", // --color-tint-purple
  orchid: "#dd59ff", // --color-accent-orchid
  sky: "#60ddff", // --color-accent-sky
  success: "#0da740", // --color-func-success
  successTint: "#ecfaed",
  paper: "#f9fafd", // --color-neutral-100
  white: "#ffffff",
  line: "#e6e9ef", // --color-neutral-200
  muted: "#626a7a", // --color-neutral-600
  ink: "#0b0c0f", // --color-neutral-950
  ink2: "#242933", // --color-neutral-750
} as const;

// --gradient-7 del hero de la web
export const HERO_GRADIENT =
  "radial-gradient(47% 202% at 32% -14%, #8868ff 0%, #9e32fc 38%, #593afd 78%, #0044ff 100%)";

// Cifras y copy oficiales (no inventar otras): https://consulto.page
export const DATOS = {
  url: "consulto.page",
  precio: "$300 MXN / mes",
  gratis: "200 búsquedas gratis, sin tarjeta",
  tesis: 311738,
  sentencias: 105856,
  internacional: 277239,
  leyes: 316,
  articulos: 55224,
  tagline: "Fuentes jurídicas verificables en el asistente de IA que ya usas.",
};

// Zonas seguras de Reels (1080x1920): arriba ~220px y abajo ~380px los tapa la UI de Instagram
export const SAFE = { top: 220, bottom: 380, side: 80 };
