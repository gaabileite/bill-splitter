import type { ReactNode } from "react";
import { Button } from "../ui";

export function Screen({
  title,
  subtitle,
  onBack,
  footer,
  children,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="screen">
      <header className="screen__head">
        {onBack && <Button variant="ghost" iconOnly icon="back" label="Back" onClick={onBack} />}
        <div>
          <h1 className="h1">{title}</h1>
          {subtitle && <p className="body-sm muted">{subtitle}</p>}
        </div>
      </header>
      <div className="screen__body">{children}</div>
      {footer && <div className="screen__footer">{footer}</div>}
    </main>
  );
}
