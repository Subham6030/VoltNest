import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export function Field({ label, children, className }: { label: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cn("field-label", className)}>
      <span>{label}</span>
      {children}
    </label>
  );
}
