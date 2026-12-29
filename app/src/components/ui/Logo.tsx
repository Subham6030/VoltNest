import { Link } from "react-router-dom";
import { config } from "../../lib/config";
import { cn } from "../../lib/cn";

export function Logo({ className, to = "/" }: { className?: string; to?: string }) {
  return (
    <Link to={to} className={cn("flex items-center gap-2 font-stretch-[125%] text-[1.1rem] font-extrabold text-ink no-underline", className)}>
      <span className="relative block h-[15px] w-[26px] rounded-[3px] border-2 border-current">
        <span className="absolute inset-x-[2px] inset-y-[2px] right-[8px] bg-accent" />
        <span className="absolute top-[3px] -right-[5px] h-[5px] w-[3px] bg-current" />
      </span>
      {config.brand}
    </Link>
  );
}
