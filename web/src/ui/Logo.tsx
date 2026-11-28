/** chipp logo lockup (mark + wordmark). */
export function ChippLogo({ height = 52 }: { height?: number }) {
  return (
    <span className="logo">
      <img src="/logo-full.png" height={height} alt="chipp" />
    </span>
  );
}
