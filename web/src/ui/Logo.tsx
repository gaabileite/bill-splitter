/** chipp logo: the real app icon next to a lowercase wordmark. */
export function ChippLogo({ size = 36 }: { size?: number }) {
  return (
    <span className="logo" aria-label="chipp">
      <img src="/logo.png" width={size} height={size} alt="" />
      <span className="logo__word" style={{ fontSize: size * 0.8 }}>
        chipp
      </span>
    </span>
  );
}
