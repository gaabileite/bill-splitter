/** chipp mark: a tilted receipt with a lilac card behind it and three sparks. */
export function ChippMark({ size = 40, inverse = false }: { size?: number; inverse?: boolean }) {
  const ink = inverse ? "#fff" : "var(--brand)";
  const back = inverse ? "rgba(255,255,255,.18)" : "var(--brand-tint)";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <g strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5">
        <rect x="9" y="22" width="19" height="30" rx="5" transform="rotate(-8 18 37)" fill={back} stroke={ink} />
        <g transform="rotate(8 32 34)">
          <path
            d="M24 16H41A4 4 0 0 1 45 20V52L41.75 48.6L38.5 52L35.25 48.6L32 52L28.75 48.6L25.5 52L22.25 48.6L19 52V21A5 5 0 0 1 24 16Z"
            fill="#fff"
            stroke={ink}
          />
          <path d="M25 27H38M25 34H33" stroke="var(--brand)" />
        </g>
      </g>
      <g stroke={ink} strokeWidth="3.2" strokeLinecap="round">
        <path d="M43 5.5l-1.4 5.2M50 8.5l-3.4 3.8M56 15.5l-5 1.8" />
      </g>
    </svg>
  );
}

export function ChippLogo({ size = 36 }: { size?: number }) {
  return (
    <span className="logo" aria-label="chipp">
      <ChippMark size={size} />
      <span className="logo__word" style={{ fontSize: size * 0.8 }}>
        chipp
      </span>
    </span>
  );
}
