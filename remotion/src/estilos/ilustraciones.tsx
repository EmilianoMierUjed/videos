// Ilustraciones vectoriales simples (personas, casa, edificio de la Corte, mazo, billete).
// `tinta` fuerza un solo relleno (útil para siluetas de trama en el estilo collage).
type P = { tinta?: string; style?: React.CSSProperties; filtro?: string };

export const Persona: React.FC<P & { genero: "ella" | "el"; ropa?: string; pelo?: string }> = ({ genero, ropa, pelo: colorPelo, tinta, style, filtro }) => {
  const piel = tinta ?? "#e7b48f";
  const pelo = tinta ?? colorPelo ?? (genero === "ella" ? "#5a3426" : "#2b2523");
  const traje = tinta ?? ropa ?? (genero === "ella" ? "#2f7f7a" : "#243a5e");
  return (
    <svg viewBox="0 0 200 360" style={style}>
      <g filter={filtro}>
        {genero === "ella" && <path d="M44 92 C40 30 160 30 156 92 L162 170 L38 170 Z" fill={pelo} />}
        <rect x="86" y="118" width="28" height="30" fill={piel} />
        <circle cx="100" cy="82" r="46" fill={piel} />
        {genero === "ella" ? (
          <path d="M54 72 C60 28 140 28 148 74 C120 56 84 56 54 72 Z" fill={pelo} />
        ) : (
          <path d="M54 76 C52 30 148 30 146 76 C128 60 76 58 54 76 Z" fill={pelo} />
        )}
        {genero === "ella" ? (
          <path d="M62 142 L138 142 L176 336 L24 336 Z" fill={traje} />
        ) : (
          <path d="M52 142 L148 142 L156 336 L44 336 Z" fill={traje} />
        )}
        {genero === "el" && !tinta && <path d="M92 142 L108 142 L104 200 L100 210 L96 200 Z" fill="#d9653b" />}
        {!tinta && (
          <>
            <circle cx="82" cy="94" r="7" fill="#e98a8a" opacity={0.6} />
            <circle cx="118" cy="94" r="7" fill="#e98a8a" opacity={0.6} />
          </>
        )}
      </g>
    </svg>
  );
};

export const Casa: React.FC<P> = ({ tinta, style, filtro }) => (
  <svg viewBox="0 0 400 380" style={style}>
    <g filter={filtro}>
      <rect x="270" y="50" width="42" height="90" fill={tinta ?? "#8c3b2a"} />
      <rect x="50" y="160" width="300" height="215" fill={tinta ?? "#e8b04a"} />
      <path d="M14 178 L200 30 L386 178 Z" fill={tinta ?? "#d9653b"} />
      {!tinta && (
        <>
          <rect x="170" y="262" width="60" height="113" fill="#243a5e" />
          <rect x="82" y="204" width="62" height="56" fill="#fff6e6" />
          <rect x="256" y="204" width="62" height="56" fill="#fff6e6" />
        </>
      )}
    </g>
  </svg>
);

export const Corte: React.FC<P> = ({ tinta, style, filtro }) => {
  const c = tinta ?? "#fff6e6";
  return (
    <svg viewBox="0 0 600 460" style={style}>
      <g filter={filtro}>
        <path d="M40 150 L300 30 L560 150 Z" fill={c} />
        <rect x="50" y="150" width="500" height="34" fill={tinta ?? "#e8dcc4"} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={78 + i * 82} y="196" width="44" height="190" fill={c} />
        ))}
        <rect x="30" y="390" width="540" height="30" fill={tinta ?? "#e8dcc4"} />
        <rect x="10" y="422" width="580" height="34" fill={c} />
      </g>
    </svg>
  );
};

export const Mazo: React.FC<P> = ({ style, filtro }) => (
  <svg viewBox="0 0 300 300" style={style}>
    <g filter={filtro}>
      <rect x="135" y="40" width="30" height="230" rx="8" fill="#8c5a2b" />
      <rect x="70" y="10" width="160" height="80" rx="16" fill="#6b3f1d" />
      <rect x="62" y="22" width="20" height="56" rx="6" fill="#e8b04a" />
      <rect x="218" y="22" width="20" height="56" rx="6" fill="#e8b04a" />
    </g>
  </svg>
);

export const Billete: React.FC<P> = ({ style, filtro }) => (
  <svg viewBox="0 0 200 90" style={style}>
    <g filter={filtro}>
      <rect x="0" y="0" width="200" height="90" rx="6" fill="#6fa86a" />
      <ellipse cx="100" cy="45" rx="30" ry="28" fill="#4c7f4a" />
      <text x="100" y="60" textAnchor="middle" fontSize="44" fontWeight="800" fill="#dff0d6" fontFamily="Inter">$</text>
    </g>
  </svg>
);

/** Filtros SVG: borde rasgado de papel y textura de fibra. Se monta una vez por composición. */
export const FiltrosPapel: React.FC = () => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <defs>
      <filter id="rasgado" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" />
        <feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="fibra">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <pattern id="trama" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <circle cx="6.5" cy="6.5" r="4.6" fill="#1d1b19" />
      </pattern>
    </defs>
  </svg>
);
