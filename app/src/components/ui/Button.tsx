import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

type Variant = "default" | "primary" | "danger" | "ghost";
type Size = "sm" | "md";

export function buttonClass(variant: Variant = "default", size: Size = "md", extra?: string) {
  return cn(
    "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-45",
    variant === "default" && "border-line bg-transparent text-ink hover:border-accent-ink",
    variant === "primary" && "border-accent bg-accent text-on-accent hover:brightness-110",
    variant === "danger" && "border-line bg-transparent text-bad hover:border-bad",
    variant === "ghost" && "border-transparent bg-transparent text-muted hover:bg-raise hover:text-ink",
    size === "sm" ? "px-2.5 py-1 text-[13px]" : "px-3.5 py-2",
    extra,
  );
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant, size, className, type = "button", ...rest }: Props) {
  return <button type={type} className={buttonClass(variant, size, className)} {...rest} />;
}
