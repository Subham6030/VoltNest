import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";
import { cn } from "../../lib/cn";

export function ThemeToggle({ compact = false, className }: { compact?: boolean; className?: string }) {
  const { theme, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      title="Light / dark"
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-[13px] font-medium text-ink transition-colors hover:border-accent-ink",
        className,
      )}
    >
      {theme === "dark" ? <Moon size={15} /> : <Sun size={15} />}
      {!compact && <span className="hidden sm:inline">Light / dark</span>}
    </button>
  );
}
