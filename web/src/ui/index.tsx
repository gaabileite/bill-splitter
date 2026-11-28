import type { CSSProperties, ReactNode } from "react";

/** Typed React wrappers over the Subpilot design system CSS (web/src/design/components.css). */

const cx = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(" ");

const PATHS = {
  plus: ["M12 5v14M5 12h14"],
  check: ["M5 12.5l4.5 4.5L19 7"],
  arrow: ["M5 12h14M13 6l6 6-6 6"],
  back: ["M19 12H5M11 6l-6 6 6 6"],
  sparkle: [
    "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z",
    "M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
  ],
  repeat: ["M17 2l4 4-4 4", "M3 11V9a3 3 0 0 1 3-3h15", "M7 22l-4-4 4-4", "M21 13v2a3 3 0 0 1-3 3H3"],
  camera: ["M4 8h3l2-3h6l2 3h3v12H4z", "M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"],
  image: ["M4 5h16v14H4z", "M4 16l5-5 4 4 3-3 4 4", "M9 9.5a.5.5 0 1 0 0 .01"],
  trash: ["M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"],
  minus: ["M5 12h14"],
  copy: ["M9 9h11v11H9z", "M5 15V4h11"],
  users: ["M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1", "M16 5.5a3 3 0 0 1 0 5.5", "M18 14.2a5 5 0 0 1 3 4.8v1"],
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name].map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}

interface ButtonProps {
  variant?: "primary" | "brand" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  icon?: IconName;
  iconOnly?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
  label?: string;
  className?: string;
  children?: ReactNode;
}

export function Button({ variant = "primary", size, icon, iconOnly, label, className, children, type = "button", ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cx("sp-btn", `sp-btn--${variant}`, size && size !== "md" && `sp-btn--${size}`, iconOnly && "sp-btn--icon", className)}
      {...rest}
    >
      {icon && <Icon name={icon} size={18} />}
      {children}
    </button>
  );
}

interface ChipProps {
  tone?: "neutral" | "brand" | "success" | "warning" | "danger" | "dark";
  icon?: IconName;
  selected?: boolean;
  onClick?: () => void;
  children?: ReactNode;
}

export function Chip({ tone = "neutral", icon, selected, onClick, children }: ChipProps) {
  const t = selected ? "dark" : tone;
  const cls = cx("sp-chip", t !== "neutral" && `sp-chip--${t}`);
  const inner = (
    <>
      {icon && <Icon name={icon} size={14} />}
      {children}
    </>
  );
  return onClick ? (
    <button type="button" className={cls} aria-pressed={!!selected} onClick={onClick}>
      {inner}
    </button>
  ) : (
    <span className={cls}>{inner}</span>
  );
}

export function Card({ flat, xl, className, style, children }: { flat?: boolean; xl?: boolean; className?: string; style?: CSSProperties; children?: ReactNode }) {
  return (
    <div className={cx("sp-card", flat && "sp-card--flat", xl && "sp-card--xl", className)} style={style}>
      {children}
    </div>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <div className="sp-section">
      <h2>{title}</h2>
      {action && (
        <button type="button" className="sp-link" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  );
}

export function SegmentedControl({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  const idx = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div className="sp-seg" role="tablist" aria-label={label} style={{ ["--n" as string]: options.length, ["--idx" as string]: idx }}>
      <span className="sp-seg__thumb" />
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
