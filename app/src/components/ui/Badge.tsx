import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { toneFor } from "../../lib/format";

export function Badge({ children, tone, className }: { children: ReactNode; tone?: string; className?: string }) {
  const t = tone ?? (typeof children === "string" ? toneFor(children) : "muted");
  return (
    <span
      className={cn(
        "inline-block rounded-full border px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
        t === "good" && "border-good text-good",
        t === "warn" && "border-warn text-warn",
        t === "bad" && "border-bad text-bad",
        t === "info" && "border-info text-info",
        t === "muted" && "border-muted text-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}
